try:
	import pymysql
	# Use PyMySQL as a drop-in replacement for MySQLdb
	pymysql.install_as_MySQLdb()
except Exception:
	# If pymysql isn't installed, avoid raising at import time so the
	# development server and template libraries can still load.
	# Recommended: install pymysql into your virtualenv with pip.
	pass
