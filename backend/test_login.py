#!/usr/bin/env python3
"""
Test de login et vérification du JWT
"""
import os
import requests
from dotenv import load_dotenv

load_dotenv()

BASE_URL = "http://localhost:8000"
EMAIL = "hindourrach@gmail.com"
PASSWORD = "123456789"

print("🔐 TEST DE LOGIN\n")

try:
    # 1. Login
    print(f"1️⃣ Connexion avec {EMAIL}...")
    response = requests.post(
        f"{BASE_URL}/auth/login/json",
        json={"email": EMAIL, "password": PASSWORD},
        timeout=5
    )
    
    print(f"   Status: {response.status_code}")
    
    if response.status_code != 200:
        print(f"   ❌ Erreur: {response.text}")
    else:
        data = response.json()
        token = data.get("access_token")
        print(f"   ✅ Token reçu: {token[:20]}...\n")
        
        # 2. Décoder le JWT
        from jose import jwt
        decoded = jwt.decode(token, options={"verify_signature": False})
        print(f"2️⃣ Contenu du JWT:")
        print(f"   sub (user_id): {decoded.get('sub')}")
        print(f"   role: {decoded.get('role')}")
        print(f"   Full: {decoded}\n")
        
        # 3. Appeler /users/me
        print(f"3️⃣ Appel GET /users/me...")
        response = requests.get(
            f"{BASE_URL}/users/me",
            headers={"Authorization": f"Bearer {token}"},
            timeout=5
        )
        print(f"   Status: {response.status_code}")
        if response.status_code == 200:
            user_data = response.json()
            print(f"   Email: {user_data.get('email')}")
            print(f"   Role: {user_data.get('role')}")
            print(f"   Full: {user_data}")
        else:
            print(f"   ❌ Erreur: {response.text}")

except Exception as e:
    print(f"❌ ERREUR: {e}")
    import traceback
    traceback.print_exc()
