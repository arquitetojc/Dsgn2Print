/*
 * Author: Jose-Claudio Oliveira
 * Last update: 18/Dec/2026
 * 
 * This script is to manage the shopping cart.
 * 
 */

$(function () {
  const storageKey = "capybara-store-cart";
  const taxRate = 0.1;
  const $cartItems = $("#cart-items");
  const $cartEmpty = $("#cart-empty");
  const $cartError = $("#cart-error");
  let productCatalog = window.productCatalog ?? Object.create(null);
  let $cartStatus = $("#cart-status");
  if (!$cartStatus.length) {
    $cartStatus = $("<p>", {
      id: "cart-status",
      class: "visually-hidden",
      role: "status",
      "aria-live": "polite"
    }).appendTo("body");
  }
  let cart = [];

  function announce(message, $trigger) {
    $cartStatus.text(message);

    if (!$trigger || !$trigger.length) {
      return;
    }

    let $feedback = $trigger.siblings(".cart-feedback");
    if (!$feedback.length) {
      $feedback = $("<span>", {
        class: "cart-feedback",
        role: "status",
        "aria-live": "polite"
      }).insertAfter($trigger);
    }
    $feedback.text(message);
  }

  function showStorageError(message) {
    $cartError.text(message).prop("hidden", false);
    announce(message);
  }

  function isValidCartItem(item) {
    return item !== null
      && typeof item === "object"
      && typeof item.id === "string"
      && /^[a-z0-9-]+$/.test(item.id)
      && typeof item.name === "string"
      && item.name.length > 0
      && typeof item.image === "string"
      && /^img\/[A-Za-z0-9._-]+$/.test(item.image)
      && Number.isFinite(item.price)
      && item.price > 0
      && Number.isSafeInteger(item.quantity)
      && item.quantity > 0;
  }

  function readCart() {
    try {
      const storedCart = window.localStorage.getItem(storageKey);

      if (storedCart === null) {
        return [];
      }

      const parsedCart = JSON.parse(storedCart);
      if (!Array.isArray(parsedCart) || parsedCart.some((item) => !isValidCartItem(item))) {
        throw new TypeError("Stored cart data has an invalid format.");
      }

      return parsedCart;
    } catch (error) {
      console.error("The cart could not be loaded from browser storage.", error);
      showStorageError("Your saved cart could not be read from this browser.");
      return [];
    }
  }

  function saveCart(updatedCart) {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(updatedCart));
    } catch (error) {
      console.error("The cart could not be saved to browser storage.", error);
      showStorageError("Your cart could not be saved. Check your browser storage settings.");
      return false;
    }

    cart = updatedCart;
    $cartError.prop("hidden", true).text("");
    renderCart();
    return true;
  }

  function formatCurrency(cents) {
    return `$${(cents / 100).toFixed(2)}`;
  }

  function itemPriceInCents(item) {
    return Math.round(item.price * 100);
  }

  function createActionButton(action, product, iconClass, label, disabled = false) {
    return $("<button>", {
      type: "button",
      class: "cart-control",
      "data-cart-action": action,
      "data-product-id": product.id,
      "aria-label": label,
      disabled
    }).append($("<i>", {
      class: `las ${iconClass}`,
      "aria-hidden": "true"
    }));
  }

  function createCartRow(item) {
    const product = productCatalog[item.id] ?? item;
    const productName = product.name || item.name;
    const productForControls = { ...item, name: productName };
    const itemSubtotal = itemPriceInCents(item) * item.quantity;
    const $row = $("<tr>");
    const $thumbnail = $("<img>", {
      class: "cart-thumbnail",
      src: product.image || item.image,
      alt: product.imageAlt || `${productName} fidget toy`
    });
    const $quantityControls = $("<td>");
    const $decrease = createActionButton(
      "decrease",
      productForControls,
      "la-minus-circle",
      `Decrease ${productName} quantity`,
      item.quantity === 1
    );
    const $increase = createActionButton(
      "increase",
      productForControls,
      "la-plus-circle",
      `Increase ${productName} quantity`
    );
    const $remove = createActionButton(
      "remove",
      productForControls,
      "la-trash",
      `Remove ${productName} from cart`
    );

    $quantityControls
      .append($decrease)
      .append($("<span>", { class: "cart-quantity", text: item.quantity }))
      .append($increase)
      .append($remove);

    return $row
      .append($("<td>").append($thumbnail))
      .append($("<td>").append($("<a>", {
        href: `product.html?id=${encodeURIComponent(item.id)}`,
        text: productName
      })))
      .append($("<td>", {
        class: "cart-description-column",
        text: product.description || item.description || ""
      }))
      .append($quantityControls)
      .append($("<td>", { text: formatCurrency(itemSubtotal) }));
  }

  function renderCart() {
    const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
    window.dispatchEvent(new CustomEvent("cart:updated", {
      detail: { itemCount }
    }));

    if (!$cartItems.length) {
      return;
    }

    $cartItems.empty();

    const subtotal = cart.reduce(
      (total, item) => total + itemPriceInCents(item) * item.quantity,
      0
    );
    const tax = Math.round(subtotal * taxRate);

    cart.forEach((item) => $cartItems.append(createCartRow(item)));
    $cartEmpty.prop("hidden", cart.length !== 0);
    $("#cart-subtotal").text(formatCurrency(subtotal));
    $("#cart-tax").text(formatCurrency(tax));
    $("#cart-total").text(formatCurrency(subtotal + tax));

    announce(`Cart updated. ${itemCount} ${itemCount === 1 ? "item" : "items"} in cart.`);
  }

  if ($cartItems.length) {
    $(document).on("products:loaded", function (event, products) {
      productCatalog = products;
      renderCart();
    });
  }

  function getProductFromButton($button) {
    const $product = $button.closest("[data-product-id]");
    const id = $product.attr("data-product-id");
    const name = $product.find("h3, h1").first().text().trim();
    const $price = $product.find(".price").first();
    const priceText = $price.attr("data-current-price")
      || $price.find(".current-price").text()
      || $price.text().replace(/[^0-9.]/g, "");
    const image = $product.find("img").first().attr("src");
    const price = Number.parseFloat(priceText);
    const product = { id, name, image, price, quantity: 1 };

    return $product.length && isValidCartItem(product) ? product : null;
  }

  $(document).on("click", ".add-to-cart", function () {
    const $button = $(this);
    const product = getProductFromButton($button);

    if (!product) {
      console.error("Unable to add product: its product details are missing or invalid.");
      announce("This product could not be added to your cart.", $button);
      return;
    }

    const existing = cart.find((item) => item.id === product.id);
    const updatedCart = existing
      ? cart.map((item) => item.id === product.id
        ? { ...item, quantity: item.quantity + 1 }
        : item)
      : [...cart, product];

    if (saveCart(updatedCart)) {
      announce(`${product.name} added to cart.`, $button);
    } else {
      announce("Your cart could not be saved. Check your browser storage settings.", $button);
    }
  });

  $(document).on("click", ".cart-control", function () {
    const action = String($(this).attr("data-cart-action"));
    const productId = String($(this).attr("data-product-id"));
    const existing = cart.find((item) => item.id === productId);

    if (!existing) {
      console.error(`Cart item "${productId}" was not found.`);
      announce("That cart item could not be updated.");
      return;
    }

    let updatedCart;
    if (action === "remove") {
      updatedCart = cart.filter((item) => item.id !== productId);
    } else if (action === "increase") {
      updatedCart = cart.map((item) => item.id === productId
        ? { ...item, quantity: item.quantity + 1 }
        : item);
    } else if (action === "decrease" && existing.quantity > 1) {
      updatedCart = cart.map((item) => item.id === productId
        ? { ...item, quantity: item.quantity - 1 }
        : item);
    } else {
      return;
    }

    saveCart(updatedCart);
  });

  cart = readCart();
  renderCart();
});
