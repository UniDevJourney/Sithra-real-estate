"use client";

import { Send } from "lucide-react";
import { useState } from "react";

const amenityOptions = ["Lift", "Power Backup", "Gym", "Swimming Pool", "Security", "Garden", "Club House", "Reserved Parking"];

export function ListingForm() {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    const payload = {
      title: form.get("title"),
      description: form.get("description"),
      price: Number(form.get("price")),
      address: form.get("address"),
      city: form.get("city"),
      locality: form.get("locality"),
      propertyType: form.get("propertyType"),
      intent: form.get("intent"),
      bedrooms: Number(form.get("bedrooms") || 0) || null,
      bathrooms: Number(form.get("bathrooms") || 0) || null,
      balconies: Number(form.get("balconies") || 0) || null,
      parking: Number(form.get("parking") || 0) || null,
      furnishing: form.get("furnishing"),
      floorNumber: Number(form.get("floorNumber") || 0) || null,
      totalFloors: Number(form.get("totalFloors") || 0) || null,
      carpetAreaSqFt: Number(form.get("carpetAreaSqFt") || 0) || null,
      builtUpAreaSqFt: Number(form.get("builtUpAreaSqFt") || 0) || null,
      plotAreaSqFt: Number(form.get("plotAreaSqFt") || 0) || null,
      possessionStatus: form.get("possessionStatus"),
      constructionStatus: form.get("constructionStatus"),
      ownershipType: form.get("ownershipType"),
      reraProjectNo: form.get("reraProjectNo"),
      contactName: form.get("contactName"),
      contactPhone: form.get("contactPhone"),
      contactEmail: form.get("contactEmail"),
      preferredContact: form.get("preferredContact"),
      amenities: amenityOptions.filter((item) => form.get(item)),
      images: String(form.get("images") || "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      submitForReview: Boolean(form.get("submitForReview"))
    };

    const response = await fetch("/api/properties", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    setBusy(false);
    if (response.ok) {
      event.currentTarget.reset();
      setMessage("Listing saved. Admin approval is required before public display.");
    } else {
      const body = await response.json().catch(() => null);
      setMessage(body?.error ? "Please review the form values." : "Unable to save listing.");
    }
  }

  return (
    <form className="form-grid" onSubmit={submit}>
      <div className="filter-grid">
        <div className="field">
          <label>Title</label>
          <input className="input" name="title" required defaultValue="Premium 3 BHK near Metro Corridor" />
        </div>
        <div className="field">
          <label>Price</label>
          <input className="input" name="price" type="number" required defaultValue="14500000" />
        </div>
      </div>
      <div className="field">
        <label>Description</label>
        <textarea
          className="textarea"
          name="description"
          required
          defaultValue="Well-planned property with verified ownership documents, strong connectivity, and practical amenities for Indian families."
        />
      </div>
      <div className="filter-grid">
        <input className="input" name="address" placeholder="Address" required defaultValue="Baner, Pune" />
        <input className="input" name="city" placeholder="City" required defaultValue="Pune" />
        <input className="input" name="locality" placeholder="Locality" required defaultValue="Baner" />
        <select className="select" name="propertyType" defaultValue="APARTMENT">
          <option value="APARTMENT">Apartment</option>
          <option value="VILLA">Villa</option>
          <option value="PLOT">Plot</option>
          <option value="OFFICE">Office</option>
          <option value="SHOP">Shop</option>
          <option value="COMMERCIAL">Commercial</option>
          <option value="FARMHOUSE">Farmhouse</option>
        </select>
        <select className="select" name="intent" defaultValue="SALE">
          <option value="SALE">Sale</option>
          <option value="RENT">Rent</option>
        </select>
        <select className="select" name="furnishing" defaultValue="SEMI_FURNISHED">
          <option value="UNFURNISHED">Unfurnished</option>
          <option value="SEMI_FURNISHED">Semi furnished</option>
          <option value="FULLY_FURNISHED">Fully furnished</option>
        </select>
      </div>
      <div className="filter-grid">
        <input className="input" name="bedrooms" type="number" placeholder="Bedrooms" defaultValue="3" />
        <input className="input" name="bathrooms" type="number" placeholder="Bathrooms" defaultValue="3" />
        <input className="input" name="balconies" type="number" placeholder="Balconies" defaultValue="2" />
        <input className="input" name="parking" type="number" placeholder="Parking" defaultValue="1" />
        <input className="input" name="floorNumber" type="number" placeholder="Floor" defaultValue="8" />
        <input className="input" name="totalFloors" type="number" placeholder="Total floors" defaultValue="24" />
        <input className="input" name="carpetAreaSqFt" type="number" placeholder="Carpet area" defaultValue="1180" />
        <input className="input" name="builtUpAreaSqFt" type="number" placeholder="Built-up area" defaultValue="1420" />
        <input className="input" name="plotAreaSqFt" type="number" placeholder="Plot area" />
        <select className="select" name="possessionStatus" defaultValue="READY_TO_MOVE">
          <option value="READY_TO_MOVE">Ready to move</option>
          <option value="UNDER_CONSTRUCTION">Under construction</option>
          <option value="NEW_LAUNCH">New launch</option>
          <option value="RESALE">Resale</option>
        </select>
        <select className="select" name="constructionStatus" defaultValue="COMPLETED">
          <option value="COMPLETED">Completed</option>
          <option value="UNDER_CONSTRUCTION">Under construction</option>
          <option value="PLANNING">Planning</option>
        </select>
        <select className="select" name="ownershipType" defaultValue="FREEHOLD">
          <option value="FREEHOLD">Freehold</option>
          <option value="LEASEHOLD">Leasehold</option>
          <option value="COOPERATIVE">Cooperative</option>
          <option value="POWER_OF_ATTORNEY">Power of attorney</option>
        </select>
      </div>
      <input className="input" name="reraProjectNo" placeholder="RERA project number if applicable" />
      <input
        className="input"
        name="images"
        placeholder="Image URLs, comma separated"
        defaultValue="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80"
      />
      <div className="field">
        <label>Amenities</label>
        <div className="badge-row">
          {amenityOptions.map((item) => (
            <label className="meta-pill" key={item}>
              <input type="checkbox" name={item} defaultChecked={["Lift", "Security", "Reserved Parking"].includes(item)} /> {item}
            </label>
          ))}
        </div>
      </div>
      <div className="filter-grid">
        <input className="input" name="contactName" placeholder="Contact name" required defaultValue="Amit Deshmukh" />
        <input className="input" name="contactPhone" placeholder="Contact phone" required defaultValue="+91 98765 20001" />
        <input className="input" name="contactEmail" placeholder="Contact email" required defaultValue="amit.agent@sthirarealty.in" />
        <select className="select" name="preferredContact" defaultValue="Phone">
          <option>Phone</option>
          <option>WhatsApp</option>
          <option>Email</option>
        </select>
      </div>
      <label className="meta-row">
        <input type="checkbox" name="submitForReview" defaultChecked /> Submit for admin approval
      </label>
      <button className="btn btn-primary" disabled={busy} type="submit">
        <Send size={16} /> {busy ? "Saving..." : "Save listing"}
      </button>
      {message ? <p className="notice">{message}</p> : null}
    </form>
  );
}
