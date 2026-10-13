"""
Module One: imports standard library and defines DataProcessor.
"""

import json
import sys


class DataProcessor:
    """Processes structured data."""

    def __init__(self, raw_data: str):
        self.raw_data = raw_data

    def parse(self) -> dict:
        return json.loads(self.raw_data)
