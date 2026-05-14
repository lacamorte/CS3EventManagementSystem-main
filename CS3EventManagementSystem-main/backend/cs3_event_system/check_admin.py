from events.models import CustomUser
user = CustomUser.objects.filter(email='admin@test.com').first()
if user:
    print(f'Admin user exists: {user.email}, is_superuser={user.is_superuser}')
else:
    print('Admin user does not exist')
