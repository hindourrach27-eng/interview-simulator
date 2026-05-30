#!/usr/bin/env python3
import os
from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()
MONGO_URI = os.getenv('MONGO_URI')
client = MongoClient(MONGO_URI)
db = client['interview_simulator']
users = db['users']

print('📋 ÉTAT EXACT DE LA BASE DE DONNÉES:\n')
for u in users.find({}):
    email = u.get('email')
    role = u.get('role')
    hash_start = u.get('hashed_password', '')[:30]
    print(f'Email: {email}')
    print(f'  Role: {role}')
    print(f'  Password hash: {hash_start}...')
    print()

client.close()
