import math

from django.core.exceptions import RequestDataTooBig
from rest_framework import status
from rest_framework.exceptions import Throttled
from rest_framework.response import Response
from rest_framework.views import exception_handler as drf_exception_handler


def custom_exception_handler(exc, context):
    """Return consistent JSON shapes for 429 rate limits and oversized request payloads."""
    if isinstance(exc, RequestDataTooBig):
        return Response(
            {
                'detail': 'Request body exceeds the maximum allowed size.',
                'code': 'payload_too_large',
            },
            status=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
        )

    response = drf_exception_handler(exc, context)
    if response is not None and isinstance(exc, Throttled):
        retry_after = max(1, math.ceil(exc.wait)) if exc.wait is not None else 3600
        response.data = {
            'detail': f'Rate limit exceeded. Try again in {retry_after} seconds.',
            'code': 'rate_limited',
            'retry_after': retry_after,
        }
        response['Retry-After'] = str(retry_after)
    return response
