#!/usr/bin/env python3
"""
Script simple de restauration du compte admin
"""

import asyncio
from datetime import datetime
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
import os
from dotenv import load_dotenv

# Charger les variables d'environnement
load_dotenv()

# Configuration du hash
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

async def restore_admin():
    """Restaure le compte admin"""
    
    mongo_uri = os.getenv("MONGO_URI", "mongodb+srv://SmartInterview:SmartInterview@smartinterview.5q8dq.mongodb.net/?retryWrites=true&w=majority")
    
    client = AsyncIOMotorClient(mongo_uri)
    db = client["smartinterview"]
    
    email = "hindourrach27@gmail.com"
    password = "123456789"
    
    try:
        print(f"🔄 Connexion à MongoDB...")
        # Vérifier la connexion
        await db.command("ping")
        print(f"✅ Connexion réussie!\n")
        
        # Vérifier si l'utilisateur existe
        existing_user = await db["users"].find_one({"email": email})
        
        if existing_user:
            print(f"ℹ️  Utilisateur trouvé: {email}")
            print(f"   ID: {existing_user['_id']}")
            
            # Mettre à jour avec le nouveau mot de passe et rôle admin
            hashed_password = hash_password(password)
            result = await db["users"].update_one(
                {"email": email},
                {"$set": {
                    "hashed_password": hashed_password,
                    "role": "admin",
                    "updated_at": datetime.utcnow()
                }}
            )
            
            print(f"✅ Compte mis à jour!")
            print(f"   - Mot de passe: réinitialisé")
            print(f"   - Rôle: admin")
        else:
            # Créer le nouvel utilisateur
            print(f"🆕 Création du compte admin...")
            
            hashed_password = hash_password(password)
            
            new_user = {
                "email": email,
                "hashed_password": hashed_password,
                "role": "admin",
                "created_at": datetime.utcnow(),
                "updated_at": datetime.utcnow(),
            }
            
            result = await db["users"].insert_one(new_user)
            print(f"✅ Compte créé!")
            print(f"   ID: {result.inserted_id}")
        
        print(f"\n✨ === SUCCÈS ===")
        print(f"Tu peux maintenant te connecter :")
        print(f"📧 Email: {email}")
        print(f"🔐 Mot de passe: {password}")
        
    except Exception as e:
        print(f"❌ Erreur: {e}")
        import traceback
        traceback.print_exc()
    finally:
        client.close()
        print(f"\n✅ Connexion fermée")

if __name__ == "__main__":
    asyncio.run(restore_admin())
