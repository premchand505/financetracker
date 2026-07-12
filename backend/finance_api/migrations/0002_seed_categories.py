from django.db import migrations

def seed_categories(apps, schema_editor):
    Category = apps.get_model('finance_api', 'Category')
    default_categories = [
        'Food', 'Travel', 'Shopping', 'Bills', 'Salary', 'Investment', 'Health', 'Entertainment', 'Other'
    ]
    for category_name in default_categories:
        Category.objects.get_or_create(name=category_name, is_default=True)

def remove_categories(apps, schema_editor):
    Category = apps.get_model('finance_api', 'Category')
    default_categories = [
        'Food', 'Travel', 'Shopping', 'Bills', 'Salary', 'Investment', 'Health', 'Entertainment', 'Other'
    ]
    Category.objects.filter(name__in=default_categories).delete()

class Migration(migrations.Migration):

    dependencies = [
        ('finance_api', '0001_initial'),
    ]

    operations = [
        migrations.RunPython(seed_categories, reverse_code=remove_categories),
    ]
