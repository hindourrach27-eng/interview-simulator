# 🔒 CORRECTION SÉCURITÉ - Flux Admin Sécurisé

## ✅ Changements Implémentés

### 1. **Backend - Sécurisation du Signup** (`backend/app/auth.py`)

**AVANT (Vulnérable)**:
```python
doc = {
    "email": payload.email,
    "hashed_password": hashed,
    "role": payload.role,  # ❌ Accepte n'importe quel role!
    "created_at": now,
}
```

**APRÈS (Sécurisé)**:
```python
doc = {
    "email": payload.email,
    "hashed_password": hashed,
    "role": "user",  # ✅ Forcé à "user"
    "created_at": now,
}
```

### 2. **Backend - Schema Signup** (`backend/app/schemas.py`)

**AVANT**:
```python
class UserCreate(UserBase):
    password: str
    # Héritait de UserBase qui avait le champ 'role'
```

**APRÈS**:
```python
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    # Plus de champ 'role' possible!
```

### 3. **Backend - Nouvel Endpoint de Promotion** (`backend/app/auth.py`)

```python
@router.post("/promote-to-admin", response_model=PromoteUserResponse)
async def promote_to_admin(
    payload: PromoteUserRequest,
    database: DatabaseDep,
    admin_user: Annotated[UserInDB, Depends(require_admin)],
):
    """Promouvoir un utilisateur en admin (admin only)"""
    # Seulement les admins existants peuvent promouvoir
    # ...
```

**Endpoint**: `POST /auth/promote-to-admin`
**Payload**: `{"user_id": "...objectid..."}`
**Auth**: Bearer token d'un admin
**Réponse**: Succès ou erreur

### 4. **Frontend - Simplification Signup** (`frontend/src/pages/SignupPage.jsx`)

- ❌ Supprimé le champ "Clé Admin"
- ❌ Supprimé la logique `role = adminKey === "SmartInterview2025" ? "admin" : "user"`
- ✅ Nouveau flux simple: email + password = compte user

### 5. **Frontend - API Update** (`frontend/src/api/auth.js`)

**AVANT**:
```javascript
export async function signup({ email, password, role })
```

**APRÈS**:
```javascript
export async function signup({ email, password })
```

---

## 🚀 Nouveau Flux de Création d'Admin

### **Étape 1: Créer le PREMIER Admin**

```bash
cd backend
python create_admin.py

# Entrer:
# Email: hindourrach@gmail.com
# Password: (votre password)
```

### **Étape 2: Login et Récupérer le Token Admin**

```bash
# Via le frontend: /login
# Ou via curl:
curl -X POST http://localhost:8000/auth/login/json \
  -H "Content-Type: application/json" \
  -d '{"email": "hindourrach@gmail.com", "password": "..."}'

# Copier le token reçu
```

### **Étape 3: Créer des Utilisateurs Normaux**

```bash
# Via le frontend: /signup
# Ils ont TOUJOURS role="user" (forcé au backend)
```

### **Étape 4: Promouvoir un Utilisateur en Admin**

```bash
# Besoin de l'ID de l'utilisateur à promouvoir
# Récupérer via /admin/users (endpoint existant)

curl -X POST http://localhost:8000/auth/promote-to-admin \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "65a1b2c3d4e5f6g7h8i9j0k1"
  }'

# Réponse:
# {
#   "message": "L'utilisateur ... a été promu en administrateur.",
#   "user_id": "65a1b2c3d4e5f6g7h8i9j0k1",
#   "new_role": "admin"
# }
```

---

## 🔐 Sécurité Garantie

| Scénario | Avant | Après |
|----------|-------|-------|
| Signup avec `role="admin"` | ❌ Créait un admin | ✅ Erreur 422 (champ non reconnu) |
| Bypass clé admin | ❌ Possible | ✅ Impossible |
| Créer admin sans script | ❌ Oui (vulnérable) | ✅ Nécessite endpoint `/promote-to-admin` + admin existant |
| Admin non autorisé promouvoir | ❌ N/A | ✅ Rejeté (require_admin) |

---

## 🧪 Tests

Lancer le script de test:
```bash
python test_new_admin_flow.py
```

Test manuel avec curl:
```bash
# 1. Signup normal
curl -X POST http://localhost:8000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email": "test@test.com", "password": "password123"}'

# Vérifier que le role est "user" dans la réponse

# 2. Login et récupérer token
curl -X POST http://localhost:8000/auth/login/json \
  -H "Content-Type: application/json" \
  -d '{"email": "test@test.com", "password": "password123"}'

# 3. Vérifier /users/me
curl -X GET http://localhost:8000/users/me \
  -H "Authorization: Bearer <TOKEN>"

# 4. Tenter l'endpoint admin (doit échouer car pas admin)
curl -X POST http://localhost:8000/auth/promote-to-admin \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"user_id": "xxx"}'
# Réponse: 403 Forbidden
```

---

## 📝 Résumé des Fichiers Modifiés

1. ✅ `backend/app/auth.py` - Signup sécurisé + endpoint promote
2. ✅ `backend/app/schemas.py` - UserCreate sans role
3. ✅ `frontend/src/pages/SignupPage.jsx` - Suppression champ admin key
4. ✅ `frontend/src/api/auth.js` - Fonction signup simplifiée
5. ✅ `backend/test_new_admin_flow.py` - Script de test

---

## ⚠️ Important

- Les admins EXISTANTS ne sont pas affectés
- Les endpoints admin (`/admin/users`, etc.) restent protégés
- Le frontend reste IDENTIQUE fonctionnellement

---

## 🎯 Conclusion

- **Faille de sécurité**: FERMÉE ✅
- **Espace admin**: PRÉSERVÉ ✅  
- **Flux utilisateur**: SIMPLIFIÉ ✅
- **Code frontend**: MINIMAL CHANGE ✅
