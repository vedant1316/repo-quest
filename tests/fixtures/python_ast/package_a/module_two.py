"""
Module Two: exercises relative imports within package_a.
"""

from .module_one import DataProcessor


def format_processor_output(processor: DataProcessor) -> str:
    """Formats output from DataProcessor."""
    data = processor.parse()
    return str(data)
