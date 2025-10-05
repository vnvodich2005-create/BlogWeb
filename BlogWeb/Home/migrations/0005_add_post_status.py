"""Add status field to Post"""
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('Home', '0004_profile'),
    ]

    operations = [
        migrations.AddField(
            model_name='post',
            name='status',
            field=models.CharField(choices=[('HOI_DAP', 'Hỏi đáp'), ('THAC_MAC', 'Thắc mắc'), ('KINH_NGHIEM', 'Kinh nghiệm'), ('DANH_GIA', 'Đánh giá')], default='HOI_DAP', max_length=20),
            preserve_default=False,
        ),
    ]
