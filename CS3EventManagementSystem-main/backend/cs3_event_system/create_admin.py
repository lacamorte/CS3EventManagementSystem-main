from events.models import CustomUser
if not CustomUser.objects.filter(email='admin@test.com').exists():
    CustomUser.objects.create_superuser('admin@test.com', 'admin@test.com', 'admin123')
    print('Admin user created: admin@test.com / admin123')
else:
    print('Admin user already exists')
