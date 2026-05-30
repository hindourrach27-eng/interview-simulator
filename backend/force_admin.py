#!/usr/bin/env python3
import os
from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")
EMAIL = "hindourrach27@gmail.com"

print(f"🔄 Forçage du rôle admin pour {EMAIL}...\n")

try:
    client = MongoClient(MONGO_URI)
    db = client["smartinterview"]
    users = db["users"]
    
    # Vérifier avant
    user_before = users.find_one({"email": EMAIL})
    print(f"Avant: Rôle = {user_before.get('role', 'NOT SET')}")
    
    # Forcer l'update
    result = users.update_one(
        {"email": EMAIL},
        {"$set": {"role": "admin"}}
    )
    
    print(f"Matches: {result.matched_count}")
    print(f"Modified: {result.modified_count}")
    
    # Vérifier après
    user_after = users.find_one({"email": EMAIL})
    print(f"\nAprès: Rôle = {user_after.get('role', 'NOT SET')}")
    
    client.close()
    
    print("\n✅ Rôle admin assigné!")
    print("🔓 IMPORTANT: Déconnecte-toi et reconnecte-toi!")
    
except Exception as e:
    print(f"❌ Erreur: {e}")
    import traceback
    traceback.print_exc()
