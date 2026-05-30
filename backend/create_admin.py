#!/usr/bin/env python3
import os
from dotenv import load_dotenv
from pymongo import MongoClient
from passlib.context import CryptContext
from datetime import datetime

load_dotenv()
MONGO_URI = os.getenv("MONGO_URI")

print("🔐 === CRÉER UN COMPTE ADMIN ===\n")

# Choix
email = input("📧 Email du nouvel admin: ").strip()
password = input("🔐 Mot de passe: ").strip()

if not email or not password:
    print("❌ Email et mot de passe requis!")
    exit(1)

try:
    client = MongoClient(MONGO_URI)
    db = client["smartinterview"]
    users = db["users"]
    
    # Vérifier si existe
    existing = users.find_one({"email": email})
    if existing:
        print(f"\n⚠️  L'email {email} existe déjà")
        override = input("Overrider le rôle à 'admin'? (y/n): ").strip().lower()
        
        if override == "y":
            pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
            hashed = pwd_context.hash(password)
            
            users.update_one(
                {"email": email},
                {"$set": {
                    "hashed_password": hashed,
                    "role": "admin",
                    "updated_at": datetime.utcnow()
                }}
            )
            print(f"✅ Compte {email} mis à jour en admin!")
        else:
            print("❌ Annulé")
    else:
        # Créer nouveau
        pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
        hashed = pwd_context.hash(password)
        
        result = users.insert_one({
            "email": email,
            "hashed_password": hashed,
            "role": "admin",
            "created_at": datetime.utcnow()
        })
        
        print(f"\n✅ Compte admin créé!")
        print(f"   ID: {result.inserted_id}")
    
    client.close()
    
    print("\n" + "="*50)
    print("🎯 Tu peux te connecter avec:")
    print(f"   📧 {email}")
    print(f"   🔐 {password}")
    print("="*50)
    
except Exception as e:
    print(f"❌ Erreur: {e}")
    import traceback
    traceback.print_exc()
