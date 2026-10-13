"""
Entry point: exercises absolute imports from package_a, simple_module, standard library, and external package.
"""

import os
import sys

# External dependency
import requests

# Internal project dependencies
import package_a.module_one
from simple_module import calculate_circle_area


def main():
    print("Entry point simulation")
