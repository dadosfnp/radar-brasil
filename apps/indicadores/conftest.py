import pytest
from unittest.mock import patch, MagicMock


@pytest.fixture(autouse=True)
def mock_google_sheets():
    """Intercept all Google Sheets calls so tests never need credentials."""
    mock_ws = MagicMock()
    mock_ws.get_all_records.return_value = []
    mock_spreadsheet = MagicMock()
    mock_spreadsheet.worksheet.return_value = mock_ws
    mock_spreadsheet.get_worksheet_by_id.return_value = mock_ws
    mock_client = MagicMock()
    mock_client.open_by_key.return_value = mock_spreadsheet

    with (
        patch("gspread.service_account", return_value=mock_client),
        patch("gspread.service_account_from_dict", return_value=mock_client),
    ):
        yield
