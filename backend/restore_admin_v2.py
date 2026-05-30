#!/usr/bin/env python3
import sys
import os
from dotenv import load_dotenv

load_dotenv()

print("🔄 Script de restauration admin - v2")

try:
    print("📦 Import des dépendances...")
    from pymongo import MongoClient
    from passlib.context import CryptContext
    from datetime import datetime
    print("✅ Dépendances importées")
    
    # Config depuis .env
    MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
    EMAIL = "hindourrach27@gmail.com"
    PASSWORD = "123456789"
    
    print(f"\n📋 Configuration:")
    print(f"   URI: {MONGO_URI[:40]}...")
    
    print("\n🔐 Préparation du hash...")
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
    hashed_pwd = pwd_context.hash(PASSWORD)
    print(f"✅ Hash créé: {hashed_pwd[:20]}...")
    
    print("\n📡 Connexion à MongoDB...")
    client = MongoClient(MONGO_URI)
    db = client["smartinterview"]
    users_col = db["users"]
    print("✅ Connecté à MongoDB")
    
    print(f"\n🔍 Recherche de l'utilisateur {EMAIL}...")
    user = users_col.find_one({"email": EMAIL})
    
    if user:
        print(f"✅ Utilisateur trouvé!")
        print(f"   ID: {user['_id']}")
        
        # Mise à jour
        result = users_col.update_one(
            {"email": EMAIL},
            {"$set": {
                "hashed_password": hashed_pwd,
                "role": "admin",
                "updated_at": datetime.utcnow()
            }}
        )
        print(f"✅ Compte mis à jour!")
    else:
        print(f"🆕 Utilisateur n'existe pas, création...")
        
        result = users_col.insert_one({
            "email": EMAIL,
            "hashed_password": hashed_pwd,
            "role": "admin",
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        })
        print(f"✅ Compte créé!")
        print(f"   ID: {result.inserted_id}")
    
    client.close()
    
    print("\n" + "="*50)
    print("✨ SUCCÈS! Tu peux te connecter maintenant")
    print("="*50)
    print(f"📧 Email:    {EMAIL}")
    print(f"🔐 Password: {PASSWORD}")
    print("="*50)
    
except Exception as e:
    print(f"\n❌ ERREUR: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)
