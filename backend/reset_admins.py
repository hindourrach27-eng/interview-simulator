#!/usr/bin/env python3
import os
from dotenv import load_dotenv
from pymongo import MongoClient
from passlib.context import CryptContext
from datetime import datetime

load_dotenv()
MONGO_URI = os.getenv('MONGO_URI')
client = MongoClient(MONGO_URI)
db = client['interview_simulator']
users = db['users']

print("🔥 NETTOYAGE ET RECRÉATION DES ADMINS\n")

# 1. Supprimer les anciens comptes
print("1️⃣ Suppression des comptes existants...")
users.delete_many({"email": {"$in": ["hindourrach@gmail.com", "hindourrach27@gmail.com"]}})
print("   ✅ Comptes supprimés\n")

# 2. Créer les 2 nouveaux admins
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

admins = [
    {"email": "hindourrach@gmail.com", "password": "Admin123456"},
    {"email": "hindourrach27@gmail.com", "password": "Admin654321"}
]

print("2️⃣ Création des nouveaux admins...")
for admin_data in admins:
    email = admin_data["email"]
    password = admin_data["password"]
    hashed = pwd_context.hash(password)
    
    result = users.insert_one({
        "email": email,
        "hashed_password": hashed,
        "role": "admin",
        "created_at": datetime.utcnow()
    })
    
    print(f"   ✅ {email} créé avec role='admin'")

print("\n" + "="*60)
print("✅ ADMINS CRÉÉS AVEC SUCCÈS!")
print("="*60)
print("\nAdmin 1:")
print("  📧 hindourrach@gmail.com")
print("  🔐 Admin123456")
print("\nAdmin 2:")
print("  📧 hindourrach27@gmail.com")
print("  🔐 Admin654321")
print("\n" + "="*60)

client.close()
