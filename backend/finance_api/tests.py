from django.urls import reverse
from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.test import APITestCase
from .models import Category, Income, Expense
from datetime import date
from decimal import Decimal

class FinanceAPITests(APITestCase):

    def setUp(self):
        # Create users
        self.user_a = User.objects.create_user(username='usera', password='password123', email='usera@example.com')
        self.user_b = User.objects.create_user(username='userb', password='password123', email='userb@example.com')
        
        self.food_cat = Category.objects.get_or_create(name='Food')[0]
        self.salary_cat = Category.objects.get_or_create(name='Salary')[0]

    def get_jwt_tokens(self, username, password):
        url = reverse('token_obtain_pair')
        response = self.client.post(url, {'username': username, 'password': password})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        return response.data['access'], response.data['refresh']

    def test_user_registration(self):
        url = reverse('auth_register')
        data = {
            'username': 'newuser',
            'email': 'newuser@example.com',
            'password': 'newpassword123',
            'first_name': 'New',
            'last_name': 'User'
        }
        response = self.client.post(url, data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(User.objects.filter(username='newuser').count(), 1)

    def test_user_profile(self):
        access_token, _ = self.get_jwt_tokens('usera', 'password123')
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token}')
        
        url = reverse('user_profile')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['username'], 'usera')
        
        # Test edit profile
        response = self.client.patch(url, {'first_name': 'UserA_First'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['first_name'], 'UserA_First')

    def test_income_crud_and_isolation(self):
        access_token_a, _ = self.get_jwt_tokens('usera', 'password123')
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token_a}')
        
        url_list = reverse('income-list')
        data = {
            'title': 'Salary Jan',
            'amount': '5000.00',
            'category_id': self.salary_cat.id,
            'date': '2026-01-15',
            'notes': 'Monthly salary payment'
        }
        response = self.client.post(url_list, data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        income_id = response.data['id']
        
        url_detail = reverse('income-detail', args=[income_id])
        response = self.client.get(url_detail)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['title'], 'Salary Jan')
        
        bad_data = data.copy()
        bad_data['amount'] = '-10.00'
        response = self.client.post(url_list, bad_data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        
        access_token_b, _ = self.get_jwt_tokens('userb', 'password123')
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token_b}')
        
        response = self.client.get(url_list)
        self.assertEqual(len(response.data), 0)
        
        response = self.client.get(url_detail)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_expense_crud_and_isolation(self):
        access_token_a, _ = self.get_jwt_tokens('usera', 'password123')
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token_a}')
        
        url_list = reverse('expense-list')
        data = {
            'title': 'Grocery Store',
            'amount': '150.00',
            'category_id': self.food_cat.id,
            'date': '2026-01-20',
            'notes': 'Weekly groceries'
        }
        response = self.client.post(url_list, data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        expense_id = response.data['id']
        
        access_token_b, _ = self.get_jwt_tokens('userb', 'password123')
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token_b}')
        
        url_detail = reverse('expense-detail', args=[expense_id])
        response = self.client.get(url_detail)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_dashboard_calculations(self):
        access_token_a, _ = self.get_jwt_tokens('usera', 'password123')
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token_a}')
        
        today = date.today()
        
        Income.objects.create(user=self.user_a, title='Income A', amount=Decimal('3000.00'), category=self.salary_cat, date=today)
        Expense.objects.create(user=self.user_a, title='Expense A', amount=Decimal('500.00'), category=self.food_cat, date=today)
        Expense.objects.create(user=self.user_a, title='Expense B', amount=Decimal('200.00'), category=self.food_cat, date=today)
        
        url = reverse('dashboard_summary')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['current_balance'], 2300.00)
        self.assertEqual(response.data['monthly_income'], 3000.00)
        self.assertEqual(response.data['monthly_expense'], 700.00)
        self.assertEqual(response.data['savings'], 2300.00)
        
        category_breakdown = response.data['category_breakdown']
        self.assertEqual(len(category_breakdown), 1)
        self.assertEqual(category_breakdown[0]['category'], 'Food')
        self.assertEqual(category_breakdown[0]['amount'], 700.0)

    def test_filtering_and_reports(self):
        access_token_a, _ = self.get_jwt_tokens('usera', 'password123')
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token_a}')
        
        Income.objects.create(user=self.user_a, title='Income 1', amount=Decimal('100.00'), category=self.salary_cat, date=date(2026, 1, 10))
        Income.objects.create(user=self.user_a, title='Income 2', amount=Decimal('200.00'), category=self.salary_cat, date=date(2026, 2, 10))
        
        url_list = reverse('income-list')
        response = self.client.get(url_list, {'start_date': '2026-02-01', 'end_date': '2026-02-28'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['title'], 'Income 2')
        
        url_reports = reverse('reports_export')
        response = self.client.get(url_reports, {'export': 'csv', 'start_date': '2026-01-01', 'end_date': '2026-02-28'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('text/csv', response['Content-Type'])
        
        response = self.client.get(url_reports, {'export': 'pdf', 'start_date': '2026-01-01', 'end_date': '2026-02-28'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('application/pdf', response['Content-Type'])
