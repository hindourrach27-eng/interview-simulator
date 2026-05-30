#!/usr/bin/env python3
import os
from dotenv import load_dotenv
from pymongo import MongoClient
from datetime import datetime

load_dotenv()
MONGO_URI = os.getenv("MONGO_URI")

print("🔍 === DIAGNOSTIC COMPLET ===\n")

try:
    client = MongoClient(MONGO_URI)
    db = client["smartinterview"]
    users = db["users"]
    
    print("📋 TOUS LES USERS EN BASE:")
    print("-" * 60)
    all_users = list(users.find({}))
    for u in all_users:
        print(f"  Email: {u.get('email')}")
        print(f"    Rôle: {u.get('role', 'NOT SET')}")
        print(f"    ID: {u.get('_id')}")
        print()
    
    print("-" * 60)
    
    # Vérifier l'utilisateur spécifique
    email = "hindourrach27@gmail.com"
    user = users.find_one({"email": email})
    
    if user:
        print(f"\n✅ Utilisateur '{email}' trouvé!")
        print(f"   Rôle EN BASE: '{user.get('role', 'NOT SET')}'")
        
        # Forcer admin maintenant
        print(f"\n🔄 Forçage du rôle à 'admin'...")
        result = users.update_one(
            {"email": email},
            {"$set": {"role": "admin", "updated_at": datetime.utcnow()}}
        )
        print(f"   Modifié: {result.modified_count} document(s)")
        
        # Vérifier après update
        user_after = users.find_one({"email": email})
        print(f"   Rôle APRÈS UPDATE: '{user_after.get('role')}'")
    else:
        print(f"\n❌ Utilisateur '{email}' N'EXISTE PAS en base!")
        print(f"\n📝 Création du user admin...")
        
        from passlib.context import CryptContext
        pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
        hashed = pwd_context.hash("123456789")
        
        result = users.insert_one({
            "email": email,
            "hashed_password": hashed,
            "role": "admin",
            "created_at": datetime.utcnow()
        })
        print(f"   ✅ Créé avec ID: {result.inserted_id}")
    
    client.close()
    print("\n" + "="*60)
    print("✅ DIAGNOSTIC TERMINÉ")
    print("="*60)
    print("Prochaines étapes:")
    print("1. Redémarre le backend: uvicorn app.main:app --reload")
    print("2. Logout du frontend")
    print("3. Login avec hindourrach27@gmail.com / 123456789")
    
except Exception as e:
    print(f"❌ ERREUR: {e}")
    import traceback
    traceback.print_exc()
