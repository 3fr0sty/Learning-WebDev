import os
import sqlite3
from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, jsonify, redirect, request, session
from werkzeug.security import check_password_hash, generate_password_hash

# =============================================================================
# App & Database Setup
# =============================================================================

load_dotenv()

# static_folder=".." lets Flask serve files from the project root (HTML/, CSS/, JS/, images/)
app = Flask(__name__, static_folder="../static", static_url_path="")
app.secret_key = os.environ.get("SECRET_KEY")

# Absolute path to the DB file, so it works no matter what folder you run "python app.py" from
DATABASE = Path(__file__).parent / "website.db"


def init_db():
    # Creates the users table on startup if it doesn't already exist.
    # UNIQUE on name/email prevents duplicate accounts (raises IntegrityError).
    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()
    cursor.execute(
        "CREATE TABLE IF NOT EXISTS users ("
        "id INTEGER PRIMARY KEY AUTOINCREMENT, "
        "name TEXT NOT NULL UNIQUE, "
        "password TEXT NOT NULL, "
        "first_name TEXT, "
        "last_name TEXT, "
        "email TEXT)"
    )
    for column in ("first_name", "last_name", "email"):
        try:
            cursor.execute(f"ALTER TABLE users ADD COLUMN {column} TEXT")
        except sqlite3.OperationalError:
            # Raised if the column already exists, which is fine
            pass
    cursor.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email)")
    conn.commit()
    conn.close()


# Security Headers: only load scripts, styles, images from this origin (plus Vue & Google Fonts)
@app.after_request
def add_security_headers(response):
    response.headers["Content-Security-Policy"] = (
        "default-src 'self'; "
        "script-src 'self' https://unpkg.com 'unsafe-eval'; "
        "style-src 'self' https://fonts.googleapis.com; "
        "font-src https://fonts.gstatic.com"
    )
    return response


# =============================================================================
# Helper Functions
# =============================================================================

def checkPass(password):
    # Check if the password meets the security requirements
    if len(password) < 8:
        return False, "Password must be at least 8 characters long"
    if not any(char.isdigit() for char in password):
        return False, "Password must contain at least one number"
    if not any(char.isupper() for char in password):
        return False, "Password must contain at least one uppercase letter"
    if not any(char.islower() for char in password):
        return False, "Password must contain at least one lowercase letter"
    if not any(char in r"!@#$%^&*()-_=+[{]}\|;:'\",<.>/?`~" for char in password):
        return False, "Password must contain at least one special character"
    return True, ""


# =============================================================================
# Page Routes (HTML files)
# =============================================================================

@app.route("/")
@app.route("/index.html")
def home():
    return app.send_static_file("HTML/index.html")


@app.route("/about.html")
def about():
    return app.send_static_file("HTML/about.html")


@app.route("/contact.html")
def contact():
    return app.send_static_file("HTML/contact.html")


@app.route("/memberships.html")
def membershipsPage():
    return app.send_static_file("HTML/memberships.html")


@app.route("/checkout.html")
def checkout():
    return app.send_static_file("HTML/checkout.html")


@app.route("/signup.html")
def signupPage():
    return app.send_static_file("HTML/signup.html")


@app.route("/login.html")
def loginPage():
    if session.get("username"):
        return redirect("/workout.html")  # already logged in, no need to log in again
    return app.send_static_file("HTML/login.html")


# Protected pages (only accessible when logged in)

@app.route("/workout.html")
def workout():
    if not session.get("username"):
        return redirect("/")
    return app.send_static_file("HTML/workout.html")


@app.route("/account-settings.html")
def account_settings():
    if not session.get("username"):
        return redirect("/")
    return app.send_static_file("HTML/account-settings.html")


# =============================================================================
# Authentication Routes (Login, Signup, Signout, Session Check)
# =============================================================================

@app.route("/login.html", methods=["POST"])
def login():
    # request.form pulls values by each <input>'s "name" attribute
    email = (request.form.get("email") or "").strip().lower()
    password = request.form.get("password")

    if not email or not password:
        return jsonify({"success": False, "message": "Please enter your email and password"}), 400

    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()
    # ? placeholders keep raw user input out of the SQL string (prevents SQL injection)
    cursor.execute(
        "SELECT id, name, first_name, email, password FROM users WHERE lower(email) = ? OR lower(name) = ?",
        (email, email),
    )
    user = cursor.fetchone()
    conn.close()

    if user and check_password_hash(user[4], password):
        session["username"] = user[3] or user[1]
        display_name = user[2] or user[3] or user[1]
        return jsonify({"success": True, "message": "Welcome, " + display_name}), 200

    return jsonify({"success": False, "message": "Incorrect email or password"}), 400


@app.route("/signup.html", methods=["POST"])
def signup():
    first_name = (request.form.get("first_name") or "").strip()
    last_name = (request.form.get("last_name") or "").strip()
    email = (request.form.get("email") or "").strip().lower()
    password = request.form.get("password")
    

    if not first_name or not last_name or not email or not password:
        return jsonify({"success": False, "message": "First name, last name, email, and password are required"}), 400

    is_valid, error_message = checkPass(password)
    if not is_valid:
        return jsonify({"success": False, "message": error_message}), 400

    hashedPassword = generate_password_hash(password)

    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()
    try:
        cursor.execute(
            "INSERT INTO users (name, first_name, last_name, email, password) VALUES (?,?,?,?,?)",
            (email, first_name, last_name, email, hashedPassword),
        )
        conn.commit()
        conn.close()
        return jsonify({"success": True, "message": "Account created successfully, please log in"})
    except sqlite3.IntegrityError:
        # Raised when the UNIQUE constraint on "email"/"name" is violated
        conn.close()
        return jsonify({"success": False, "message": "An account with this email already exists"}), 409


@app.route("/signout")
def signOut():
    session.pop("username", None)
    return jsonify({"sign_out_success": True})


@app.route("/whoami")
def whoami():
    user_key = session.get("username")
    first_name = None

    if user_key:
        conn = sqlite3.connect(DATABASE)
        cursor = conn.cursor()
        cursor.execute(
            "SELECT first_name FROM users WHERE lower(email) = lower(?) OR lower(name) = lower(?)",
            (user_key, user_key),
        )
        row = cursor.fetchone()
        conn.close()
        if row:
            first_name = row[0]

    return jsonify({"logged_in_as": user_key, "first_name": first_name})


# =============================================================================
# Account Settings Routes
# =============================================================================

@app.route("/account-information", methods=["GET"])
def get_account_information():
    user_key = session.get("username")
    if not user_key:
        return jsonify({"success": False, "message": "Not logged in"}), 401

    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()
    cursor.execute(
        "SELECT first_name, last_name, email FROM users WHERE lower(email) = lower(?) OR lower(name) = lower(?)",
        (user_key, user_key),
    )
    user_info = cursor.fetchone()
    conn.close()

    if not user_info:
        return jsonify({"success": False, "message": "User not found"}), 404

    return jsonify({
        "success": True,
        "first_name": user_info[0] or "",
        "last_name": user_info[1] or "",
        "email": user_info[2] or "",
    })


@app.route("/account-information", methods=["POST"])
def update_account_information():
    user_key = session.get("username")
    if not user_key:
        return jsonify({"success": False, "message": "Not logged in"}), 401

    first_name = (request.form.get("first_name") or "").strip()
    last_name = (request.form.get("last_name") or "").strip()
    email = (request.form.get("email") or "").strip().lower()

    if not first_name or not last_name or not email:
        return jsonify({"success": False, "message": "First name, last name, and email are required"}), 400

    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()
    try:
        cursor.execute(
            "UPDATE users SET first_name = ?, last_name = ?, email = ?, name = ? "
            "WHERE lower(email) = lower(?) OR lower(name) = lower(?)",
            (first_name, last_name, email, email, user_key, user_key),
        )
        conn.commit()
        conn.close()
        session["username"] = email
        return jsonify({"success": True, "message": "Account information updated!"})
    except sqlite3.IntegrityError:
        conn.close()
        return jsonify({"success": False, "message": "That email is already in use"}), 409

# =============================================================================
# Admin Route
# =============================================================================

@app.route("/admin")
def admin():
    isAdmin = "harryray2009@gmail.com"
    if session.get("username") == isAdmin:
        return app.send_static_file("HTML/admin.html")
    else:
        return redirect("/")

@app.route("/admin/users", methods=["GET"])
def get_all_users():
    isAdmin = "harryray2009@gmail.com"
    if session.get("username") != isAdmin:
        return jsonify({"success": False, "message": "Unauthorized"}), 403

    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()
    cursor.execute("SELECT first_name, last_name, email FROM users")
    rows = cursor.fetchall()
    conn.close()

    users = [{"first_name": row[0], "last_name": row[1], "email": row[2]} for row in rows]
    return jsonify({"success": True, "users": users})

# =============================================================================
# Start Server
# =============================================================================

if __name__ == "__main__":
    init_db()  # make sure the table exists before the server starts accepting requests
    app.run(debug=True)
