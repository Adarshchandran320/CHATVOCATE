from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.test import override_settings
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()


class AccountsAuthTests(APITestCase):
    """Acceptance tests for custom email User model and JWT auth endpoints."""

    def setUp(self):
        self.signup_url = reverse('accounts:signup')
        self.login_url = reverse('accounts:login')
        self.logout_url = reverse('accounts:logout')
        self.refresh_url = reverse('accounts:token-refresh')
        self.profile_url = reverse('accounts:profile')
        self.valid_payload = {
            'full_name': 'Kavya Deshmukh',
            'email': 'Kavya@LawArchive.in',
            'password': 'KavyaLegal#2026',
        }

    def test_signup_returns_201_hashed_password_and_immediate_tokens(self):
        response = self.client.post(self.signup_url, self.valid_payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)
        self.assertEqual(response.data['user']['email'], 'kavya@lawarchive.in')
        self.assertEqual(response.data['user']['full_name'], 'Kavya Deshmukh')

        user = User.objects.get(email='kavya@lawarchive.in')
        self.assertNotEqual(user.password, 'KavyaLegal#2026')
        self.assertTrue(user.check_password('KavyaLegal#2026'))
        self.assertFalse(hasattr(user, 'username'))

        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {response.data['access']}")
        profile_response = self.client.get(self.profile_url)
        self.assertEqual(profile_response.status_code, status.HTTP_200_OK)
        self.assertEqual(profile_response.data['email'], 'kavya@lawarchive.in')

    def test_signup_rejects_duplicate_email_case_insensitive_and_weak_passwords(self):
        User.objects.create_user(
            email='kavya@lawarchive.in',
            full_name='Existing User',
            password='KavyaLegal#2026',
        )

        dup_response = self.client.post(self.signup_url, self.valid_payload, format='json')
        self.assertEqual(dup_response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('email', dup_response.data)

        weak_response = self.client.post(
            self.signup_url,
            {
                'full_name': 'Rohan Kulkarni',
                'email': 'rohan@domain.in',
                'password': 'weak',
            },
            format='json',
        )
        self.assertEqual(weak_response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('password', weak_response.data)

        common_response = self.client.post(
            self.signup_url,
            {
                'full_name': 'Rohan Kulkarni',
                'email': 'rohan@domain.in',
                'password': 'Password1',
            },
            format='json',
        )
        self.assertEqual(common_response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('password', common_response.data)

        mismatch_response = self.client.post(
            self.signup_url,
            {
                'full_name': 'Rohan Kulkarni',
                'email': 'rohan@domain.in',
                'password': 'RohanLegal#2026',
                'confirm_password': 'RohanLegal#2027',
            },
            format='json',
        )
        self.assertEqual(mismatch_response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('confirm_password', mismatch_response.data)

    def test_login_succeeds_with_case_insensitive_email_and_rejects_bad_credentials(self):
        User.objects.create_user(
            email='rohan@domain.in',
            full_name='Rohan Kulkarni',
            password='RohanLegal#2026',
        )

        ok_response = self.client.post(
            self.login_url,
            {'email': '  ROHAN@DOMAIN.IN ', 'password': 'RohanLegal#2026'},
            format='json',
        )
        self.assertEqual(ok_response.status_code, status.HTTP_200_OK)
        self.assertIn('access', ok_response.data)
        self.assertIn('refresh', ok_response.data)

        wrong_pw = self.client.post(
            self.login_url,
            {'email': 'rohan@domain.in', 'password': 'WrongPassword1'},
            format='json',
        )
        self.assertEqual(wrong_pw.status_code, status.HTTP_401_UNAUTHORIZED)

        unknown_email = self.client.post(
            self.login_url,
            {'email': 'nobody@domain.in', 'password': 'Password1'},
            format='json',
        )
        self.assertEqual(unknown_email.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_profile_requires_authentication(self):
        response = self.client.get(self.profile_url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_refresh_rotates_token_and_logout_blacklists_refresh_token(self):
        signup_response = self.client.post(self.signup_url, self.valid_payload, format='json')
        access = signup_response.data['access']
        refresh = signup_response.data['refresh']

        refresh_response = self.client.post(
            self.refresh_url,
            {'refresh': refresh},
            format='json',
        )
        self.assertEqual(refresh_response.status_code, status.HTTP_200_OK)
        self.assertIn('access', refresh_response.data)
        rotated_refresh = refresh_response.data['refresh']
        new_access = refresh_response.data['access']

        # Unauthenticated logout must fail
        unauth_logout = self.client.post(
            self.logout_url,
            {'refresh': rotated_refresh},
            format='json',
        )
        self.assertEqual(unauth_logout.status_code, status.HTTP_401_UNAUTHORIZED)

        # Authenticated logout blacklists the refresh token
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {new_access}')
        logout_response = self.client.post(
            self.logout_url,
            {'refresh': rotated_refresh},
            format='json',
        )
        self.assertEqual(logout_response.status_code, status.HTTP_200_OK)

        # Reusing the blacklisted refresh token must fail
        self.client.credentials()
        reuse_response = self.client.post(
            self.refresh_url,
            {'refresh': rotated_refresh},
            format='json',
        )
        self.assertEqual(reuse_response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_create_superuser_without_username(self):
        admin_user = User.objects.create_superuser(
            email='Admin@Chatvocate.in',
            full_name='Site Admin',
            password='AdminPassword1',
        )
        self.assertTrue(admin_user.is_staff)
        self.assertTrue(admin_user.is_superuser)
        self.assertEqual(admin_user.email, 'admin@chatvocate.in')


class AuthRateLimitTests(APITestCase):
    """Tests for login (20/hr per IP) and signup (10/hr per IP) throttling."""

    def setUp(self):
        cache.clear()
        self.signup_url = reverse('accounts:signup')
        self.login_url = reverse('accounts:login')
        User.objects.create_user(
            email='throttle@domain.in',
            full_name='Throttle Target',
            password='ThrottleLegal#2026',
        )

    def tearDown(self):
        cache.clear()

    @override_settings(SIGNUP_THROTTLE_RATE='2/hour', LOGIN_THROTTLE_RATE='3/hour')
    def test_signup_and_login_throttling_return_429_and_track_ips_independently(self):
        # Exhaust signup limit on 10.1.0.1
        for idx in range(2):
            resp = self.client.post(
                self.signup_url,
                {
                    'full_name': f'User {idx}',
                    'email': f'signup{idx}@domain.in',
                    'password': 'SignupLegal#2026',
                },
                format='json',
                REMOTE_ADDR='10.1.0.1',
            )
            self.assertEqual(resp.status_code, status.HTTP_201_CREATED)

        blocked_signup = self.client.post(
            self.signup_url,
            {
                'full_name': 'User 3',
                'email': 'signup3@domain.in',
                'password': 'SignupLegal#2026',
            },
            format='json',
            REMOTE_ADDR='10.1.0.1',
        )
        self.assertEqual(blocked_signup.status_code, status.HTTP_429_TOO_MANY_REQUESTS)
        self.assertEqual(blocked_signup.data['code'], 'rate_limited')
        self.assertIn('Retry-After', blocked_signup)

        # Login has an independent counter on the same IP 10.1.0.1
        for _ in range(3):
            login_resp = self.client.post(
                self.login_url,
                {'email': 'throttle@domain.in', 'password': 'ThrottleLegal#2026'},
                format='json',
                REMOTE_ADDR='10.1.0.1',
            )
            self.assertEqual(login_resp.status_code, status.HTTP_200_OK)

        blocked_login = self.client.post(
            self.login_url,
            {'email': 'throttle@domain.in', 'password': 'ThrottleLegal#2026'},
            format='json',
            REMOTE_ADDR='10.1.0.1',
        )
        self.assertEqual(blocked_login.status_code, status.HTTP_429_TOO_MANY_REQUESTS)
        self.assertEqual(blocked_login.data['code'], 'rate_limited')
        self.assertIsInstance(blocked_login.data['retry_after'], int)
        self.assertIn('Retry-After', blocked_login)

        # A different IP still succeeds for both login and signup
        other_login = self.client.post(
            self.login_url,
            {'email': 'throttle@domain.in', 'password': 'ThrottleLegal#2026'},
            format='json',
            REMOTE_ADDR='10.1.0.2',
        )
        self.assertEqual(other_login.status_code, status.HTTP_200_OK)
