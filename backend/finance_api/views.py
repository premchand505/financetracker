import csv
from datetime import date, timedelta
from decimal import Decimal

from django.http import HttpResponse
from django.contrib.auth.models import User
from django.db.models import Sum
from django.db.models.functions import TruncMonth

from rest_framework import generics, permissions, viewsets, status
from rest_framework.views import APIView
from rest_framework.response import Response

from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

import django_filters

from .models import Category, Income, Expense
from .serializers import (
    UserRegisterSerializer,
    UserSerializer,
    CategorySerializer,
    IncomeSerializer,
    ExpenseSerializer
)

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserRegisterSerializer
    permission_classes = [permissions.AllowAny]

class UserProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user

class CategoryListView(generics.ListAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.IsAuthenticated]

# Filtering classes
class IncomeFilter(django_filters.FilterSet):
    start_date = django_filters.DateFilter(field_name="date", lookup_expr="gte")
    end_date = django_filters.DateFilter(field_name="date", lookup_expr="lte")
    category = django_filters.NumberFilter(field_name="category__id")

    class Meta:
        model = Income
        fields = ['category', 'start_date', 'end_date']

class ExpenseFilter(django_filters.FilterSet):
    start_date = django_filters.DateFilter(field_name="date", lookup_expr="gte")
    end_date = django_filters.DateFilter(field_name="date", lookup_expr="lte")
    category = django_filters.NumberFilter(field_name="category__id")

    class Meta:
        model = Expense
        fields = ['category', 'start_date', 'end_date']

class IncomeViewSet(viewsets.ModelViewSet):
    serializer_class = IncomeSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_class = IncomeFilter
    search_fields = ['title', 'notes']
    ordering_fields = ['date', 'amount']
    ordering = ['-date']

    def get_queryset(self):
        return Income.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class ExpenseViewSet(viewsets.ModelViewSet):
    serializer_class = ExpenseSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_class = ExpenseFilter
    search_fields = ['title', 'notes']
    ordering_fields = ['date', 'amount']
    ordering = ['-date']

    def get_queryset(self):
        return Expense.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class DashboardSummaryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        today = date.today()
        current_year = today.year
        current_month = today.month

        # Total calculations
        total_income = Income.objects.filter(user=request.user).aggregate(total=Sum('amount'))['total'] or Decimal('0.00')
        total_expense = Expense.objects.filter(user=request.user).aggregate(total=Sum('amount'))['total'] or Decimal('0.00')
        current_balance = total_income - total_expense

        # Monthly calculations
        monthly_income = Income.objects.filter(
            user=request.user,
            date__year=current_year,
            date__month=current_month
        ).aggregate(total=Sum('amount'))['total'] or Decimal('0.00')

        monthly_expense = Expense.objects.filter(
            user=request.user,
            date__year=current_year,
            date__month=current_month
        ).aggregate(total=Sum('amount'))['total'] or Decimal('0.00')

        savings = monthly_income - monthly_expense

        # Expense breakdown by category for the current month
        expense_by_category = Expense.objects.filter(
            user=request.user,
            date__year=current_year,
            date__month=current_month
        ).values('category__name').annotate(total=Sum('amount')).order_by('-total')

        category_breakdown = [
            {
                'category': item['category__name'],
                'amount': float(item['total'])
            } for item in expense_by_category
        ]

        # Recent Transactions (10 most recent merged)
        recent_incomes = Income.objects.filter(user=request.user).order_by('-date', '-created_at')[:10]
        recent_expenses = Expense.objects.filter(user=request.user).order_by('-date', '-created_at')[:10]

        transactions = []
        for inc in recent_incomes:
            transactions.append({
                'id': inc.id,
                'type': 'income',
                'title': inc.title,
                'amount': float(inc.amount),
                'category': inc.category.name,
                'date': inc.date.isoformat(),
                'notes': inc.notes or ""
            })
        for exp in recent_expenses:
            transactions.append({
                'id': exp.id,
                'type': 'expense',
                'title': exp.title,
                'amount': float(exp.amount),
                'category': exp.category.name,
                'date': exp.date.isoformat(),
                'notes': exp.notes or ""
            })

        transactions.sort(key=lambda x: (x['date'], x['id']), reverse=True)
        recent_transactions = transactions[:10]

        # Monthly spending / income trends for the last 6 months
        six_months_ago = today - timedelta(days=180)
        db_monthly_income = Income.objects.filter(
            user=request.user,
            date__gte=six_months_ago
        ).annotate(month=TruncMonth('date')).values('month').annotate(total=Sum('amount')).order_by('month')

        db_monthly_expense = Expense.objects.filter(
            user=request.user,
            date__gte=six_months_ago
        ).annotate(month=TruncMonth('date')).values('month').annotate(total=Sum('amount')).order_by('month')

        monthly_data = {}
        for item in db_monthly_income:
            if item['month']:
                m_str = item['month'].strftime('%Y-%m')
                if m_str not in monthly_data:
                    monthly_data[m_str] = {'month': m_str, 'income': 0.0, 'expense': 0.0}
                monthly_data[m_str]['income'] = float(item['total'])

        for item in db_monthly_expense:
            if item['month']:
                m_str = item['month'].strftime('%Y-%m')
                if m_str not in monthly_data:
                    monthly_data[m_str] = {'month': m_str, 'income': 0.0, 'expense': 0.0}
                monthly_data[m_str]['expense'] = float(item['total'])

        chart_data = sorted(monthly_data.values(), key=lambda x: x['month'])

        # Highest expense and income (all time)
        highest_expense = Expense.objects.filter(user=request.user).order_by('-amount').first()
        highest_income = Income.objects.filter(user=request.user).order_by('-amount').first()

        analytics = {
            'highest_expense': {
                'title': highest_expense.title,
                'amount': float(highest_expense.amount),
                'date': highest_expense.date.isoformat()
            } if highest_expense else None,
            'highest_income': {
                'title': highest_income.title,
                'amount': float(highest_income.amount),
                'date': highest_income.date.isoformat()
            } if highest_income else None,
        }

        return Response({
            'current_balance': float(current_balance),
            'total_income': float(total_income),
            'total_expense': float(total_expense),
            'monthly_income': float(monthly_income),
            'monthly_expense': float(monthly_expense),
            'savings': float(savings),
            'category_breakdown': category_breakdown,
            'recent_transactions': recent_transactions,
            'chart_data': chart_data,
            'analytics': analytics
        })

class ReportExportView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        start_date_str = request.query_params.get('start_date')
        end_date_str = request.query_params.get('end_date')
        report_format = request.query_params.get('format', request.query_params.get('export', 'csv')).lower()

        incomes = Income.objects.filter(user=request.user)
        expenses = Expense.objects.filter(user=request.user)

        if start_date_str:
            incomes = incomes.filter(date__gte=start_date_str)
            expenses = expenses.filter(date__gte=start_date_str)
        if end_date_str:
            incomes = incomes.filter(date__lte=end_date_str)
            expenses = expenses.filter(date__lte=end_date_str)

        income_list = list(incomes.order_by('date'))
        expense_list = list(expenses.order_by('date'))

        all_items = []
        for inc in income_list:
            all_items.append({
                'date': inc.date,
                'type': 'Income',
                'title': inc.title,
                'category': inc.category.name,
                'amount': inc.amount,
                'notes': inc.notes or ''
            })
        for exp in expense_list:
            all_items.append({
                'date': exp.date,
                'type': 'Expense',
                'title': exp.title,
                'category': exp.category.name,
                'amount': exp.amount,
                'notes': exp.notes or ''
            })

        all_items.sort(key=lambda x: x['date'])

        tot_inc = sum(x.amount for x in income_list)
        tot_exp = sum(x.amount for x in expense_list)
        net_bal = tot_inc - tot_exp

        if report_format == 'csv':
            response = HttpResponse(content_type='text/csv')
            response['Content-Disposition'] = f'attachment; filename="finance_report.csv"'
            writer = csv.writer(response)
            
            writer.writerow(['Personal Finance Report'])
            writer.writerow(['Date Range', f'{start_date_str or "Beginning"} to {end_date_str or "End"}'])
            writer.writerow(['Total Income', float(tot_inc)])
            writer.writerow(['Total Expense', float(tot_exp)])
            writer.writerow(['Net Balance', float(net_bal)])
            writer.writerow([])
            
            writer.writerow(['Date', 'Type', 'Title', 'Category', 'Amount', 'Notes'])
            for item in all_items:
                writer.writerow([item['date'].strftime('%Y-%m-%d'), item['type'], item['title'], item['category'], float(item['amount']), item['notes']])
            
            return response

        elif report_format == 'pdf':
            response = HttpResponse(content_type='application/pdf')
            response['Content-Disposition'] = f'attachment; filename="finance_report.pdf"'
            
            doc = SimpleDocTemplate(response, pagesize=letter, rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36)
            styles = getSampleStyleSheet()
            
            title_style = ParagraphStyle(
                'ReportTitle',
                parent=styles['Heading1'],
                fontSize=24,
                leading=28,
                textColor=colors.HexColor('#1E293B'),
                spaceAfter=12
            )
            h2_style = ParagraphStyle(
                'SectionHeader',
                parent=styles['Heading2'],
                fontSize=14,
                leading=18,
                textColor=colors.HexColor('#475569'),
                spaceAfter=8,
                spaceBefore=12
            )
            normal_style = styles['Normal']
            
            elements = []
            elements.append(Paragraph("Personal Finance Report", title_style))
            elements.append(Paragraph(f"Date Range: {start_date_str or 'Beginning'} to {end_date_str or 'End'}", normal_style))
            elements.append(Spacer(1, 15))
            
            summary_data = [
                ['Total Income', 'Total Expense', 'Net Balance'],
                [f"${tot_inc:,.2f}", f"${tot_exp:,.2f}", f"${net_bal:,.2f}"]
            ]
            summary_table = Table(summary_data, colWidths=[180, 180, 180])
            summary_table.setStyle(TableStyle([
                ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#F1F5F9')),
                ('TEXTCOLOR', (0,0), (-1,0), colors.HexColor('#475569')),
                ('ALIGN', (0,0), (-1,-1), 'CENTER'),
                ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
                ('FONTSIZE', (0,0), (-1,-1), 12),
                ('BOTTOMPADDING', (0,0), (-1,-1), 8),
                ('TOPPADDING', (0,0), (-1,-1), 8),
                ('GRID', (0,0), (-1,-1), 1, colors.HexColor('#CBD5E1')),
                ('TEXTCOLOR', (2,1), (2,1), colors.HexColor('#16A34A') if net_bal >= 0 else colors.HexColor('#DC2626')),
                ('FONTNAME', (0,1), (-1,1), 'Helvetica-Bold'),
            ]))
            elements.append(summary_table)
            elements.append(Spacer(1, 20))
            
            elements.append(Paragraph("Transactions Details", h2_style))
            
            table_data = [['Date', 'Type', 'Title', 'Category', 'Amount']]
            for item in all_items:
                table_data.append([
                    item['date'].strftime('%Y-%m-%d'),
                    item['type'],
                    item['title'],
                    item['category'],
                    f"${item['amount']:,.2f}"
                ])
                
            col_widths = [80, 70, 180, 110, 100]
            tx_table = Table(table_data, colWidths=col_widths)
            
            ts = [
                ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#1E293B')),
                ('TEXTCOLOR', (0,0), (-1,0), colors.white),
                ('ALIGN', (0,0), (-1,-1), 'LEFT'),
                ('ALIGN', (4,0), (4,-1), 'RIGHT'),
                ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
                ('FONTSIZE', (0,0), (-1,-1), 9),
                ('BOTTOMPADDING', (0,0), (-1,-1), 6),
                ('TOPPADDING', (0,0), (-1,-1), 6),
                ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
            ]
            for i in range(1, len(table_data)):
                bg = colors.HexColor('#F8FAFC') if i % 2 == 0 else colors.white
                ts.append(('BACKGROUND', (0,i), (-1,i), bg))
                type_color = colors.HexColor('#16A34A') if table_data[i][1] == 'Income' else colors.HexColor('#DC2626')
                ts.append(('TEXTCOLOR', (1,i), (1,i), type_color))
                ts.append(('FONTNAME', (1,i), (1,i), 'Helvetica-Bold'))
                
            tx_table.setStyle(TableStyle(ts))
            elements.append(tx_table)
            
            doc.build(elements)
            return response
            
        return Response({'error': 'Invalid format specified.'}, status=status.HTTP_400_BAD_REQUEST)
