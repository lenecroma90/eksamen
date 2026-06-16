
from flask import Flask, render_template, request, jsonify
import firebase_admin
from firebase_admin import credentials, firestore
from datetime import datetime
import os

# Lag mapper hvis de ikke finnes
os.makedirs("templates", exist_ok=True)
os.makedirs("static/css", exist_ok=True)
os.makedirs("static/js", exist_ok=True)
os.makedirs("docs", exist_ok=True)

# Opprett Flask app
app = Flask(__name__)


try:
    cred = credentials.Certificate("serviceAccountKey.json")
    firebase_admin.initialize_app(cred)
    db = firestore.client()
    print("✓ Firebase er tilkoblet")
except Exception as e:
    print("✗ Feil med Firebase:", e)
    print("  Husk å legge serviceAccountKey.json i samme mappe som app.py")

# ========== RUTER (ROUTES) ==========

@app.route("/")
def hjem():
    """Viser hovedsiden"""
    return render_template("index.html")


@app.route("/api/hendelser", methods=["GET"])
def hent_hendelser():
    """Henter alle hendelser fra Firebase"""
    try:
        # Hent alle dokumenter fra collection "it_hendelser"
        docs = db.collection("it_hendelser").order_by("opprettet", direction=firestore.Query.DESCENDING).stream()
        
        result = []
        for doc in docs:
            item = doc.to_dict()
            item["id"] = doc.id
            
            # Formatér datum
            if item.get("opprettet"):
                item["opprettet"] = item["opprettet"].strftime("%d.%m.%Y %H:%M")
            
            result.append(item)
        
        return jsonify(result)
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/hendelser", methods=["POST"])
def legg_til_hendelse():
    """Legger til ny hendelse i Firebase"""
    try:
        data = request.get_json()
        
        # Valider at obligatoriske felt er fylt
        if not data.get("tittel", "").strip():
            return jsonify({"error": "Tittel mangler"}), 400
        
        if not data.get("kategori"):
            return jsonify({"error": "Kategori mangler"}), 400
        
        if not data.get("prioritet"):
            return jsonify({"error": "Prioritet mangler"}), 400
        
        # Sjekk at verdiene er gyldige
        gyldige_kategorier = ["PC", "Skriver", "Nettverk", "Programvare"]
        gyldige_prioriteter = ["Lav", "Middels", "Høy"]
        
        if data["kategori"] not in gyldige_kategorier:
            return jsonify({"error": "Ugyldig kategori"}), 400
        
        if data["prioritet"] not in gyldige_prioriteter:
            return jsonify({"error": "Ugyldig prioritet"}), 400
        
        # Lag ny hendelse objekt
        ny_hendelse = {
            "tittel": data["tittel"].strip(),
            "kategori": data["kategori"],
            "prioritet": data["prioritet"],
            "beskrivelse": data.get("beskrivelse", "").strip(),
            "status": "Ny",
            "opprettet": datetime.now()
        }
        
        # Legg til i Firebase
        ref = db.collection("it_hendelser").add(ny_hendelse)

        return jsonify({"id": ref[0].id, "melding": "Hendelse lagret"}), 201
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/hendelser/<id>", methods=["PATCH"])
def oppdater_hendelse(id):
    """Oppdater status på hendelse"""
    try:
        data = request.get_json()
        status = data.get("status", "")
        
        # Valider status
        gyldige_statuser = ["Ny", "Under behandling", "Løst"]
        if status not in gyldige_statuser:
            return jsonify({"error": "Ugyldig status"}), 400
        
        # Sjekk at dokumentet finnes
        doc = db.collection("it_hendelser").document(id)
        if not doc.get().exists:
            return jsonify({"error": "Hendelse ikke funnet"}), 404
        
        # Oppdater status
        doc.update({"status": status})
        
        return jsonify({"melding": "Status oppdatert"})
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/hendelser/<id>", methods=["DELETE"])
def slett_hendelse(id):
    """Sletter en hendelse"""
    try:
        doc = db.collection("it_hendelser").document(id)
        
        # Sjekk at dokumentet finnes
        if not doc.get().exists:
            return jsonify({"error": "Hendelse ikke funnet"}), 404
        
        # Slett dokumentet
        doc.delete()
        
        return jsonify({"melding": "Hendelse slettet"})
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ========== START SERVER ==========
if __name__ == "__main__":
    print("Starting IT-Hendelser server...")
    print("Åpne: http://127.0.0.1:5000")
    app.run(debug=True, host="127.0.0.1", port=5000)
