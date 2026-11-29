"""pytest configuration — adds backend/ to sys.path for clean imports."""
import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
