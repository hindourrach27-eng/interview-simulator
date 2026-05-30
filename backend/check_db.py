#!/usr/bin/env python3
import os
from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()
MONGO_URI = os.getenv("MONGO_URI")

print("🔍 Vérification de la base...\n")

try:
    client = MongoClient(MONGO_URI)
    db = client["smartinterview"]
    users = db["users"]
    
    print("📋 TOUS LES COMPTES EN BASE:\n")
    all_users = list(users.find({}))
    
    if not all_users:
        print("❌ Aucun compte trouvé !")
    else:
        for u in all_users:
            print(f"Email: {u.get('email')}")
            print(f"  Rôle: {u.get('role')}")
            print(f"  ID: {u.get('_id')}\n")
    
    # Chercher le compte spécifique
    admin = users.find_one({"email": "hindourrach@gmail.com"})
    if admin:
        print(f"✅ hindourrach@gmail.com existe!")
        print(f"   role: {admin.get('role')}")
    else:
        print(f"❌ hindourrach@gmail.com N'EXISTE PAS")
    
    client.close()
    
except Exception as e:
    print(f"❌ Erreur: {e}")
    import traceback
    traceback.print_exc()
