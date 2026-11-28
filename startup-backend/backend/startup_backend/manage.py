#!/usr/bin/env python
"""Django's command-line utility for administrative tasks."""
import os
import sys

# Database driver: use the real mysqlclient when it is installed (Linux / production). Otherwise fall back to
# PyMySQL (pure Python - works on Windows without build tools). Django 6 refuses any MySQL driver that reports a
# version older than mysqlclient 2.2.1, and PyMySQL reports its own version number (1.x), so it is presented
# as a compatible version before Django loads.
try:
    import MySQLdb  # noqa: F401  (real mysqlclient)
except ImportError:
    import pymysql
    pymysql.version_info = (2, 2, 1, "final", 0)
    pymysql.install_as_MySQLdb()


def main():
    """Run administrative tasks."""
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
    try:
        from django.core.management import execute_from_command_line
    except ImportError as exc:
        raise ImportError(
            "Couldn't import Django. Are you sure it's installed and "
            "available on your PYTHONPATH environment variable? Did you "
            "forget to activate a virtual environment?"
        ) from exc
    execute_from_command_line(sys.argv)


if __name__ == '__main__':
    main()