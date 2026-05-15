import { Search } from "lucide-react";

export function SearchPanel({ compact = false }: { compact?: boolean }) {
  return (
    <form className={compact ? "panel form-grid" : "search-panel"} action="/properties">
      <div className="field">
        <label htmlFor="city">City or locality</label>
        <input className="input" id="city" name="city" placeholder="Mumbai, Whitefield, Gachibowli" />
      </div>
      <div className="field">
        <label htmlFor="intent">Buy or rent</label>
        <select className="select" id="intent" name="intent" defaultValue="">
          <option value="">Any</option>
          <option value="SALE">Buy</option>
          <option value="RENT">Rent</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="propertyType">Property type</label>
        <select className="select" id="propertyType" name="propertyType" defaultValue="">
          <option value="">Any type</option>
          <option value="APARTMENT">Apartment</option>
          <option value="VILLA">Villa</option>
          <option value="PLOT">Plot</option>
          <option value="OFFICE">Office</option>
          <option value="SHOP">Shop</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="maxPrice">Budget</label>
        <select className="select" id="maxPrice" name="maxPrice" defaultValue="">
          <option value="">No limit</option>
          <option value="10000000">Up to Rs 1 Cr</option>
          <option value="25000000">Up to Rs 2.5 Cr</option>
          <option value="50000000">Up to Rs 5 Cr</option>
          <option value="100000">Rent up to Rs 1 L</option>
        </select>
      </div>
      <button className="btn btn-primary" type="submit">
        <Search size={16} />
        Search
      </button>
    </form>
  );
}
