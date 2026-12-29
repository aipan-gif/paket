// Butiken på skärmen. Nya varor läggs till här och i #shop-view i index.html.
import { config } from "../config.js";
import { $ } from "./dom.js";

export class Shop {
  constructor({ buy }) {
    this.one = $("buy-one");
    this.bundle = $("buy-bundle");
    this.stock = $("stock");
    this.one.onclick = () => buy(false);
    this.bundle.onclick = () => buy(true);
  }

  render({ coins, toploaders }) {
    const { price, bundleSize, bundlePrice } = config.toploader;
    this.one.textContent = `1 toploader (${price})`;
    this.one.disabled = coins < price;
    this.bundle.textContent = `${bundleSize} toploaders (${bundlePrice})`;
    this.bundle.disabled = coins < bundlePrice;
    this.stock.textContent = `Lediga: ${toploaders}`;
  }
}
