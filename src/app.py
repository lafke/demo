# DEMO ONLY: vulnerable on purpose. Do not deploy or copy.
import hashlib
import pickle
import sqlite3
import subprocess

import yaml
from flask import Flask, request

app = Flask(__name__)

SECRET_KEY = "super-secret-signing-key-1234"
app.config["DEBUG"] = True


@app.route("/user")
def user():
    conn = sqlite3.connect("demo.db")
    # SQL injection
    row = conn.execute("SELECT * FROM users WHERE id = " + request.args["id"]).fetchone()
    return str(row)


@app.route("/dns")
def dns():
    # Command injection
    return subprocess.check_output("nslookup " + request.args["host"], shell=True)


@app.route("/load", methods=["POST"])
def load():
    # Insecure deserialization
    return str(pickle.loads(request.data))


@app.route("/config", methods=["POST"])
def config():
    # Unsafe YAML loading
    return str(yaml.load(request.data, Loader=yaml.Loader))


@app.route("/token")
def token():
    # Weak hash
    return hashlib.sha1(request.args["user"].encode()).hexdigest()


if __name__ == "__main__":
    app.run(host="0.0.0.0")
