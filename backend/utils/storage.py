 # Cloud Storage client
from google.cloud import storage

_client = storage.Client()

def upload_bytes(bucket_name: str, blob_name: str, data: bytes, content_type: str):
    bucket = _client.bucket(bucket_name)
    blob = bucket.blob(blob_name)
    blob.upload_from_string(data, content_type=content_type)
    return f"gs://{bucket_name}/{blob_name}"
