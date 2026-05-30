#!/usr/bin/env python3
"""
Script de test du nouvel flux de création d'admin sécurisé.
"""
import os
import requests
from dotenv import load_dotenv
import json

load_dotenv()

BASE_URL = "http://localhost:8000"

# TEST 1: Signup normal (doit créer un user, PAS un admin)
print("=" * 60)
print("TEST 1️⃣: Signup avec tentative d'admin (doit ÉCHOUER)")
print("=" * 60)

test_email_1 = "hacker@test.com"
test_password_1 = "password123"

try:
    print(f"\n📝 Tentative signup avec role='admin' (bypass sécurité)...")
    response = requests.post(
        f"{BASE_URL}/auth/signup",
        json={
            "email": test_email_1,
            "password": test_password_1,
            "role": "admin"  # Tentative de contourner la sécurité
        },
        timeout=5
    )
    
    if response.status_code == 422:
        print("   ✅ Rejeté! Le backend ne reconnaît pas le champ 'role'")
    elif response.status_code == 201:
        data = response.json()
        role = data.get("role")
        if role == "user":
            print(f"   ✅ Créé mais forçé en 'user' (role={role})")
        else:
            print(f"   ❌ PROBLÈME: role={role} au lieu de 'user'")
    else:
        print(f"   ❌ Status inattendu: {response.status_code}")
        print(f"   Réponse: {response.text}")
except Exception as e:
    print(f"   ❌ Erreur: {e}")

# TEST 2: Signup normal (sans paramètre role)
print("\n" + "=" * 60)
print("TEST 2️⃣: Signup normal (création d'un user)")
print("=" * 60)

test_email_2 = f"newuser_{int(__import__('time').time())}@test.com"
test_password_2 = "password123"

try:
    print(f"\n📝 Signup normal...")
    response = requests.post(
        f"{BASE_URL}/auth/signup",
        json={
            "email": test_email_2,
            "password": test_password_2,
        },
        timeout=5
    )
    
    if response.status_code == 201:
        data = response.json()
        user_id = data.get("id")
        role = data.get("role")
        print(f"   ✅ Compte créé!")
        print(f"   ID: {user_id}")
        print(f"   Role: {role}")
        print(f"   Email: {data.get('email')}")
        
        if role != "user":
            print(f"   ❌ PROBLÈME: Le role n'est pas 'user'!")
    else:
        print(f"   ❌ Erreur: {response.status_code}")
        print(f"   {response.text}")
except Exception as e:
    print(f"   ❌ Erreur: {e}")

# TEST 3: Login et récupération du JWT
print("\n" + "=" * 60)
print("TEST 3️⃣: Login et JWT")
print("=" * 60)

try:
    print(f"\n🔐 Connexion avec {test_email_2}...")
    response = requests.post(
        f"{BASE_URL}/auth/login/json",
        json={"email": test_email_2, "password": test_password_2},
        timeout=5
    )
    
    if response.status_code == 200:
        data = response.json()
        token = data.get("access_token")
        print(f"   ✅ Token obtenu")
        print(f"   Token: {token[:30]}...")
        
        # Décoder le JWT
        from jose import jwt
        decoded = jwt.decode(token, options={"verify_signature": False})
        print(f"\n   📋 Contenu du JWT:")
        print(f"   - sub (user_id): {decoded.get('sub')}")
        print(f"   - role: {decoded.get('role')}")
        
        # TEST 4: Vérifier /users/me
        print(f"\n   📊 Appel /users/me...")
        response_me = requests.get(
            f"{BASE_URL}/users/me",
            headers={"Authorization": f"Bearer {token}"},
            timeout=5
        )
        
        if response_me.status_code == 200:
            user_data = response_me.json()
            print(f"   ✅ /users/me retourne:")
            print(f"   - email: {user_data.get('email')}")
            print(f"   - role: {user_data.get('role')}")
            current_user_id = user_data.get("id")
        else:
            print(f"   ❌ Erreur: {response_me.status_code}")
            current_user_id = None
            
    else:
        print(f"   ❌ Erreur login: {response.status_code}")
        print(f"   {response.text}")
        token = None
        current_user_id = None
except Exception as e:
    print(f"   ❌ Erreur: {e}")
    token = None
    current_user_id = None

# TEST 5: Créer un admin d'abord avec create_admin.py
print("\n" + "=" * 60)
print("TEST 4️⃣: Créer un admin avec create_admin.py")
print("=" * 60)
print("\n   ⚠️  Avant de tester promote-to-admin, créez un admin:")
print("   $ python create_admin.py")
print("   Puis relancez ce script avec les credentials de l'admin.")

# TEST 6: Promotion d'utilisateur (quand un admin existe)
if token and current_user_id:
    print("\n" + "=" * 60)
    print("TEST 5️⃣: Promotion d'utilisateur (admin only)")
    print("=" * 60)
    print("\nℹ️  Test non effectué (nécessite un admin existant)")
    print("   Voir plus bas pour les instructions")

print("\n" + "=" * 60)
print("📋 INSTRUCTIONS COMPLÈTES")
print("=" * 60)
print("""
1. D'abord, créer un compte admin:
   $ python create_admin.py
   
2. Créer un compte utilisateur normal:
   $ python test_new_admin_flow.py
   (Utilise le test ci-dessus pour créer newuser_xxx@test.com)
   
3. Récupérer l'ID de l'utilisateur créé dans la BD:
   $ python check_db.py
   
4. Promouvoir l'utilisateur en admin:
   $ curl -X POST http://localhost:8000/auth/promote-to-admin \
     -H "Authorization: Bearer <ADMIN_TOKEN>" \
     -H "Content-Type: application/json" \
     -d '{"user_id": "<USER_ID>"}'
     
5. Vérifier que l'utilisateur est maintenant admin:
   - Relancer login/users/me
   - Le role doit être "admin"
""")

print("\n✅ Test terminé!")
