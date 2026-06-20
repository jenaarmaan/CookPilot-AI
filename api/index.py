import os
import sys

# Ensure the root directory is in the python path so imports of 'backend' resolve correctly
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.main import app
