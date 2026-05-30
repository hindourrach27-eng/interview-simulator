#!/usr/bin/env python3
import os
from dotenv import load_dotenv
from pymongo import MongoClient
from passlib.context import CryptContext

load_dotenv()
MONGO_URI = os.getenv("MONGO_URI")

print("🔐 TEST DE MOT DE PASSE\n")

try:
    client = MongoClient(MONGO_URI)
    db = client["smartinterview"]
    users = db["users"]
    
    # Récupérer l'utilisateur
    user = users.find_one({"email": "hindourrach@gmail.com"})
    
    if not user:
        print(f"❌ Utilisateur hindourrach@gmail.com N'EXISTE PAS")
        exit(1)
    
    print(f"✅ Utilisateur trouvé:")
    print(f"   Email: {user.get('email')}")
    print(f"   Role: {user.get('role')}")
    print(f"   Hash: {user.get('hashed_password')[:40]}...\n")
    
    # Tester le mot de passe
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
    
    password_to_test = "123456789"
    stored_hash = user.get('hashed_password')
    
    is_valid = pwd_context.verify(password_to_test, stored_hash)
    
    print(f"Mot de passe à tester: {password_to_test}")
    print(f"Valide: {is_valid}")
    
    if is_valid:
        print(f"\n✅ OK! Le mot de passe est correct")
    else:
        print(f"\n❌ Le mot de passe est INCORRECT")
        print(f"\nRe-créer le compte avec le bon mot de passe...")
        
        # Re-créer avec le bon hash
        hashed = pwd_context.hash(password_to_test)
        users.update_one(
            {"email": "hindourrach@gmail.com"},
            {"$set": {"hashed_password": hashed}}
        )
        
        print(f"✅ Compte mis à jour!")
        
        # Vérifier
        user_after = users.find_one({"email": "hindourrach@gmail.com"})
        is_valid_after = pwd_context.verify(password_to_test, user_after.get('hashed_password'))
        print(f"Vérification: {is_valid_after}")
    
    client.close()
    
except Exception as e:
    print(f"❌ Erreur: {e}")
    import traceback
    traceback.print_exc()
