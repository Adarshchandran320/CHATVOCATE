from datetime import timedelta

from django.contrib import admin
from django.contrib.auth import get_user_model
from django.core import mail
from django.core.cache import cache
from django.test import override_settings
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from .models import ContactMessage

User = get_user_model()


class ContactSubmissionTests(APITestCase):
    """Tests for ContactMessage persistence, validation, honeypot, throttling, and Admin."""

    def setUp(self):
        cache.clear()
        self.url = reverse('contact:submit')
        self.valid_payload = {
            'name': '  Kavya Deshmukh  ',
            'email': '  kavya@lawarchive.in  ',
            'subject': '  Citation question  ',
            'message': '  Please clarify how Section 302 citations map to page numbers.  ',
            'website': '',
        }

    def tearDown(self):
        cache.clear()

    def test_valid_submission_is_trimmed_stored_and_returns_201_without_email(self):
        response = self.client.post(self.url, self.valid_payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('detail', response.data)
        self.assertEqual(len(mail.outbox), 0)

        self.assertEqual(ContactMessage.objects.count(), 1)
        record = ContactMessage.objects.get()
        self.assertEqual(record.name, 'Kavya Deshmukh')
        self.assertEqual(record.email, 'kavya@lawarchive.in')
        self.assertEqual(record.subject, 'Citation question')
        self.assertEqual(
            record.message,
            'Please clarify how Section 302 citations map to page numbers.',
        )
        self.assertIsNotNone(record.created_at)

    def test_name_validation_min_max_and_blank(self):
        for bad_name in ('', '   ', 'A', ' A ', 'x' * 101):
            payload = {**self.valid_payload, 'name': bad_name}
            response = self.client.post(self.url, payload, format='json')
            self.assertEqual(
                response.status_code,
                status.HTTP_400_BAD_REQUEST,
                f'Expected 400 for name={bad_name!r}',
            )
            self.assertIn('name', response.data)
        self.assertEqual(ContactMessage.objects.count(), 0)

    def test_email_validation_format_and_blank(self):
        for bad_email in ('', '   ', 'not-an-email', 'kavya@'):
            payload = {**self.valid_payload, 'email': bad_email}
            response = self.client.post(self.url, payload, format='json')
            self.assertEqual(
                response.status_code,
                status.HTTP_400_BAD_REQUEST,
                f'Expected 400 for email={bad_email!r}',
            )
            self.assertIn('email', response.data)
        self.assertEqual(ContactMessage.objects.count(), 0)

    def test_subject_validation_min_max_and_blank(self):
        for bad_subject in ('', '  ', 'Hi', ' Hi ', 's' * 151):
            payload = {**self.valid_payload, 'subject': bad_subject}
            response = self.client.post(self.url, payload, format='json')
            self.assertEqual(
                response.status_code,
                status.HTTP_400_BAD_REQUEST,
                f'Expected 400 for subject={bad_subject!r}',
            )
            self.assertIn('subject', response.data)
        self.assertEqual(ContactMessage.objects.count(), 0)

    def test_message_validation_min_max_and_blank(self):
        for bad_message in ('', '   ', 'Too short', '  short  ', 'm' * 2001):
            payload = {**self.valid_payload, 'message': bad_message}
            response = self.client.post(self.url, payload, format='json')
            self.assertEqual(
                response.status_code,
                status.HTTP_400_BAD_REQUEST,
                f'Expected 400 for message={bad_message!r}',
            )
            self.assertIn('message', response.data)
        self.assertEqual(ContactMessage.objects.count(), 0)

    def test_honeypot_filled_returns_201_but_stores_nothing(self):
        spam_payload = {
            **self.valid_payload,
            'website': 'https://spam.example.com',
        }
        response = self.client.post(self.url, spam_payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('detail', response.data)
        self.assertEqual(ContactMessage.objects.count(), 0)

    @override_settings(CONTACT_THROTTLE_RATE='5/hour')
    def test_rate_limit_blocks_sixth_submission_per_ip_with_429(self):
        for idx in range(5):
            response = self.client.post(
                self.url,
                {**self.valid_payload, 'subject': f'Subject {idx}'},
                format='json',
                REMOTE_ADDR='10.0.0.15',
            )
            self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        blocked = self.client.post(
            self.url,
            self.valid_payload,
            format='json',
            REMOTE_ADDR='10.0.0.15',
        )
        self.assertEqual(blocked.status_code, status.HTTP_429_TOO_MANY_REQUESTS)
        self.assertEqual(blocked.data['code'], 'rate_limited')
        self.assertIsInstance(blocked.data['retry_after'], int)
        self.assertGreater(blocked.data['retry_after'], 0)
        self.assertIn('Retry-After', blocked)
        self.assertEqual(ContactMessage.objects.count(), 5)

        # Different IP is unaffected.
        other_ip = self.client.post(
            self.url,
            self.valid_payload,
            format='json',
            REMOTE_ADDR='10.0.0.16',
        )
        self.assertEqual(other_ip.status_code, status.HTTP_201_CREATED)

    def test_admin_registration_changelist_ordering_and_no_add(self):
        self.assertIn(ContactMessage, admin.site._registry)
        model_admin = admin.site._registry[ContactMessage]
        self.assertEqual(model_admin.ordering, ('-created_at',))
        self.assertTrue(model_admin.search_fields)
        self.assertTrue(model_admin.readonly_fields)

        first = ContactMessage.objects.create(
            name='First Sender',
            email='first@example.com',
            subject='Older inquiry',
            message='First valid inquiry message text.',
        )
        ContactMessage.objects.filter(pk=first.pk).update(
            created_at=timezone.now() - timedelta(minutes=5)
        )
        second = ContactMessage.objects.create(
            name='Second Sender',
            email='second@example.com',
            subject='Newer inquiry',
            message='Second valid inquiry message text.',
        )

        superuser = User.objects.create_superuser(
            email='admin@example.com',
            full_name='Admin User',
            password='AdminPassword#2026',
        )
        self.client.force_login(superuser)

        changelist_url = reverse('admin:contact_contactmessage_changelist')
        res = self.client.get(changelist_url)
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        body = res.content.decode('utf-8')
        self.assertIn('First Sender', body)
        self.assertIn('Second Sender', body)
        # Newest first: Second Sender appears before First Sender in the changelist HTML.
        self.assertLess(body.index('Second Sender'), body.index('First Sender'))

        add_url = reverse('admin:contact_contactmessage_add')
        add_res = self.client.get(add_url)
        self.assertEqual(add_res.status_code, status.HTTP_403_FORBIDDEN)
        self.assertIsNotNone(first.pk)
        self.assertIsNotNone(second.pk)
