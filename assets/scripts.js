/*
 * Student Name: Jose-Claudio Oliveira
 * Student ID: 041 008 759
 * Course: CST8117 - Cross-Platform Web Design
 * Semester: Fall/2026
 * Assignment: Online Store
 * Date Submitted: 30/Nov/2026
 */

/* source code ... Inspired in WordPress */

class Header extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `
        <header>
          <div class="top-header">
            <!-- Accessibility WCAG 2.4.1 (Bypass Blocks, Level A) -->
            <a href="#main-content" class="skip-link">Skip to Content</a>
            <!-- source: https://www.w3schools.com/accessibility/accessibility_skip_links.php -->
            
            <!-- Hamburger - Modile-only-->
            <!-- icons from icons8.com under CDN77 free licence -->
            <button type="button" class="hamburger"
                    data-bs-toggle="collapse"
                    data-bs-target="#cheeseburger"
                    aria-controls="cheeseburger"
                    aria-expanded="false"
                    aria-label="Toggle sitemap">
                <img class="hamburger-icon" 
                    src="https://img.icons8.com/plasticine/100/menu.png" 
                    alt="menu"/>
            </button>
            <!-- Page title -->
            <div class="page-title">
                <div class="brand">
                  <a href="index.html">
                    <img class="small-icon" src="img/square_logo.png" alt="capybara"/>
                    <h1>Capybara Store</h1>
                  </a>
                </div>
                <h4>Your Online Peace of Mind Store</h4>
            </div>
            <!-- main-nav navigation bar  -->
            <nav class="main-nav">
                
                <!-- the search bar-->
                <input class="search-bar" type="search" placeholder=" 🔎" id="search" aria-label="Search products">
                
                <!-- icons from icons8.com under CDN77 free licence -->
                <a href="cart.html" class="cart-icon" aria-label="Shopping cart">
                  <img class="nav-icon"
                     src="https://img.icons8.com/clouds/100/shopping-cart.png"
                     alt=""
                     title="Cart"/>
                </a>
              
            </nav>
          </div>
        </header>
        `;
    }
}
customElements.define('same-header', Header);

class Footer extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `
<!-- footer section -->
  <footer>
    <div class="footer-columns">
      <section class="footer-nav collapse" id="cheeseburger">
        <h2>Sitemap</h2>
        <nav aria-label="Footer sitemap">
            <ul class="sitemap-links">
              <li><a href="products.html">Products</a></li>
              <li><a href="cart.html">Cart</a></li>
              <li><a href="about-us.html">About Us</a></li>
              <li><a href="contact-us.html">Contact Us</a></li>
              <li><a href="privacy.html">Privacy Policy</a></li>
              <li><a href="terms.html">Terms & Conditions</a></li>
            </ul>
        </nav>
      </section>
      <section class="footer-social" aria-labelledby="footer-social-heading">
        <h2 id="footer-social-heading">Follow Us</h2>
        <ul class="footer-social-links">
          <li><a href="https://www.facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook"><i class="lab la-facebook-f" aria-hidden="true"></i><span class="visually-hidden">Facebook</span></a></li>
          <li><a href="#" aria-label="Twitter" title="Twitter"><i class="lab la-twitter" aria-hidden="true"></i><span class="visually-hidden">Twitter</span></a></li>
          <li><a href="#" aria-label="Instagram" title="Instagram"><i class="lab la-instagram" aria-hidden="true"></i><span class="visually-hidden">Instagram</span></a></li>
          <li><a href="#" aria-label="YouTube" title="YouTube"><i class="lab la-youtube" aria-hidden="true"></i><span class="visually-hidden">YouTube</span></a></li>
          <li><a href="#" aria-label="TikTok" title="TikTok"><i class="las la-music" aria-hidden="true"></i><span class="visually-hidden">TikTok</span></a></li>
          <li><a href="#" aria-label="Discord" title="Discord"><i class="lab la-discord" aria-hidden="true"></i><span class="visually-hidden">Discord</span></a></li>
        </ul>
      </section>
      <address class="footer-address">
        <a class="footer-address-brand" href="about-us.html">
          <img class="small-icon" src="https://img.icons8.com/clouds/100/shop.png" alt="">
          <span>Proudly Canadian</span>
          <img class="small-icon" src="https://img.icons8.com/stickers/60/canada.png" alt="">
        </a>
        <p class="footer-address-item"><i class="las la-map-marker-alt" aria-hidden="true"></i><span>Land Acknowledgement Statement</span></p>
        <p class="footer-address-item"><i class="las la-map-marker-alt" aria-hidden="true"></i><span>160 Elgin Street, Ottawa</span></p>
        <p class="footer-address-item"><i class="las la-phone" aria-hidden="true"></i><a href="tel:+16135551111">+1 613 555 1111</a></p>
      </address>
    </div>
    <p class="footer-copy">&copy; 2026 Capybara Store. All rights reserved.</p>
  </footer>
        `;
    }
}
customElements.define('same-footer', Footer);

$(function () {
  const storageKey = "capybara-store-cart";
  const $cartIcon = $(".cart-icon");

  if (!$cartIcon.length) {
    return;
  }

  function readStoredItemCount() {
    try {
      const storedCart = window.localStorage.getItem(storageKey);

      if (storedCart === null) {
        return 0;
      }

      const cart = JSON.parse(storedCart);
      if (
        !Array.isArray(cart)
        || cart.some((item) => !item || !Number.isSafeInteger(item.quantity) || item.quantity < 1)
      ) {
        throw new TypeError("Stored cart data has an invalid format.");
      }

      return cart.reduce((count, item) => count + item.quantity, 0);
    } catch (error) {
      console.error("The cart item count could not be read from browser storage.", error);
      return 0;
    }
  }

  function updateCartBadge(itemCount) {
    const count = Number.isSafeInteger(itemCount) && itemCount > 0 ? itemCount : 0;
    let $badge = $cartIcon.find(".cart-count-badge");

    if (count === 0) {
      $badge.remove();
      $cartIcon.attr("aria-label", "Shopping cart");
      return;
    }

    if (!$badge.length) {
      $badge = $("<span>", {
        class: "cart-count-badge",
        "aria-hidden": "true"
      }).appendTo($cartIcon);
    }

    $badge.text(count);
    $cartIcon.attr("aria-label", `Shopping cart, ${count} ${count === 1 ? "item" : "items"}`);
  }

  updateCartBadge(readStoredItemCount());

  window.addEventListener("cart:updated", (event) => {
    updateCartBadge(event.detail?.itemCount);
  });
  window.addEventListener("storage", (event) => {
    if (event.key === storageKey || event.key === null) {
      updateCartBadge(readStoredItemCount());
    }
  });
});

/* The Database mimic with csv */

$(function () {
  const $productDetail = $("#product-detail");
  const $catalog = $(".all-products");
  const $cartItems = $("#cart-items");

  if (!$productDetail.length && !$catalog.length && !$cartItems.length) {
    return;
  }

  const productId = new URLSearchParams(window.location.search).get("id");
  const $productNotFound = $("#product-not-found");
  const $productErrorMessage = $("#product-not-found-message");
  const $catalogLoading = $("#catalog-loading");
  const $catalogLoadError = $("#catalog-load-error");
  const $cartProductError = $("#cart-product-error");
  const expectedHeaders = [
    "id",
    "name",
    "image",
    "imageAlt",
    "price",
    "description",
    "modelCode",
    "size",
    "weight",
    "rating",
    "reviewCount",
    "Data-Category"
  ];
  const validCategories = new Set(["populars", "clearance", "releases"]);

  function showProductError(message) {
    $productErrorMessage.text(message);
    $productNotFound.prop("hidden", false);
  }

  function showLoadError(message) {
    if ($productDetail.length) {
      showProductError(message);
    }

    if ($catalog.length) {
      $catalogLoading.prop("hidden", true);
      $catalogLoadError.text(message).prop("hidden", false);
    }

    if ($cartItems.length) {
      $cartProductError.text(message).prop("hidden", false);
    }
  }

  function createProductCard(product) {
    const $card = $("<div>", { class: "card" })
      .attr("data-product-id", product.id);

    if (product.dataCategory) {
      $card.attr("data-categories", product.dataCategory);
    }

    const $image = $("<img>", {
      src: product.image,
      alt: product.imageAlt,
      title: "fidget"
    });
    const $link = $("<a>", {
      href: `product.html?id=${encodeURIComponent(product.id)}`
    }).append($("<h3>", { text: product.name }));
    const $price = $("<p>", {
      class: "price",
      text: `$${product.price.toFixed(2)}`
    });
    const $addToCart = $("<button>", {
      type: "button",
      class: "btn rounded-pill store-button add-to-cart",
      text: "Add to Cart"
    });

    return $card.append($image, $link, $price, $addToCart);
  }

  function parseProductCsv(csvText) {
    const text = csvText.replace(/^\uFEFF/, "");
    const rows = [];
    let row = [];
    let field = "";
    let insideQuotes = false;
    let quoteClosed = false;

    function finishField() {
      row.push(field);
      field = "";
    }

    function finishRow() {
      finishField();
      rows.push(row);
      row = [];
    }

    for (let index = 0; index < text.length; index += 1) {
      const character = text[index];

      if (insideQuotes) {
        if (character === '"') {
          if (text[index + 1] === '"') {
            field += '"';
            index += 1;
          } else {
            insideQuotes = false;
            quoteClosed = true;
          }
        } else {
          field += character;
        }
        continue;
      }

      if (quoteClosed) {
        if (character === ",") {
          finishField();
          quoteClosed = false;
        } else if (character === "\r" || character === "\n") {
          finishRow();
          quoteClosed = false;
          if (character === "\r" && text[index + 1] === "\n") {
            index += 1;
          }
        } else if (character !== " " && character !== "\t") {
          throw new SyntaxError("Unexpected character after a quoted CSV field.");
        }
        continue;
      }

      if (character === '"') {
        if (field.length > 0) {
          throw new SyntaxError("Unexpected quote in an unquoted CSV field.");
        }
        insideQuotes = true;
      } else if (character === ",") {
        finishField();
      } else if (character === "\r" || character === "\n") {
        finishRow();
        if (character === "\r" && text[index + 1] === "\n") {
          index += 1;
        }
      } else {
        field += character;
      }
    }

    if (insideQuotes) {
      throw new SyntaxError("Product CSV contains an unclosed quoted field.");
    }
    if (field.length > 0 || row.length > 0 || quoteClosed) {
      finishRow();
    }

    const nonEmptyRows = rows.filter((csvRow) => csvRow.some((cell) => cell.trim() !== ""));
    if (nonEmptyRows.length < 2) {
      throw new TypeError("Product CSV must include a header and at least one product.");
    }

    const headers = nonEmptyRows[0].map((header) => header.trim());
    if (
      headers.length !== expectedHeaders.length
      || headers.some((header, index) => header !== expectedHeaders[index])
    ) {
      throw new TypeError(`Product CSV columns must be: ${expectedHeaders.join(", ")}.`);
    }

    const products = Object.create(null);
    nonEmptyRows.slice(1).forEach((csvRow, index) => {
      const rowNumber = index + 2;
      if (csvRow.length !== expectedHeaders.length) {
        throw new TypeError(`Product CSV row ${rowNumber} has the wrong number of columns.`);
      }

      const values = csvRow.map((value) => value.trim());
      const [
        id,
        name,
        image,
        imageAlt,
        priceText,
        description,
        modelCode,
        size,
        weight,
        ratingText,
        reviewCountText,
        dataCategory
      ] = values;
      const price = Number(priceText);
      const rating = ratingText === "" ? null : Number(ratingText);
      const reviewCount = reviewCountText === "" ? null : Number(reviewCountText);
      const categories = dataCategory ? dataCategory.split(/\s+/) : [];

      if (
        !/^[a-z0-9-]+$/.test(id)
        || !name
        || !image
        || !imageAlt
        || !description
        || !Number.isFinite(price)
        || price <= 0
        || (rating !== null && (!Number.isFinite(rating) || rating < 0 || rating > 5))
        || (reviewCount !== null && (!Number.isSafeInteger(reviewCount) || reviewCount < 0))
        || (rating === null) !== (reviewCount === null)
        || categories.some((category) => !validCategories.has(category))
      ) {
        throw new TypeError(`Product CSV row ${rowNumber} contains invalid product data.`);
      }
      if (Object.prototype.hasOwnProperty.call(products, id)) {
        throw new TypeError(`Product CSV contains a duplicate id on row ${rowNumber}.`);
      }

      products[id] = {
        id,
        name,
        image,
        imageAlt,
        price,
        description,
        modelCode,
        size,
        weight,
        rating,
        reviewCount,
        dataCategory
      };
    });

    return products;
  }

  if ($productDetail.length && !productId) {
    showProductError("Product not found.");
    return;
  }

  /* Asynchronous HTTP request*/

  $.ajax({
    url: "assets/products-data.csv",
    dataType: "text"
  })
    .done(function (csvText) {
      let products;

      try {
        products = parseProductCsv(csvText);
      } catch (error) {
        console.error("Product CSV could not be parsed.", error);
        showLoadError("Product data is unavailable.");
        return;
      }

      window.productCatalog = products;

      if ($catalog.length) {
        const cards = Object.keys(products).map((id) => createProductCard(products[id]));
        $catalog.empty().append(cards);
        $catalogLoading.prop("hidden", true);
      }

      if ($cartItems.length) {
        $cartProductError.prop("hidden", true).text("");
      }
      $(document).trigger("products:loaded", [products]);

      if (!$productDetail.length) {
        return;
      }

      const product = Object.prototype.hasOwnProperty.call(products, productId)
        ? products[productId]
        : null;

      if (!product) {
        showLoadError("Product not found.");
        return;
      }

      $productDetail
        .attr("data-product-id", product.id)
        .prop("hidden", false);
      $("#product-image")
        .attr("src", product.image)
        .attr("alt", product.imageAlt);
      $("#product-name").text(product.name);
      $("#product-price").text(`$${product.price.toFixed(2)}`);
      $("#product-description").text(product.description);
      $("title").text(`${product.name} | Capybara Store`);

      if (product.modelCode) {
        $("#product-model").text(product.modelCode);
        $("#product-model-row").prop("hidden", false);
      }

      if (product.size || product.weight) {
        $("#product-specifications").prop("hidden", false);
      }
      if (product.size) {
        $("#product-size").text(product.size);
        $("#product-size-row").prop("hidden", false);
      }
      if (product.weight) {
        $("#product-weight").text(product.weight);
        $("#product-weight-row").prop("hidden", false);
      }

      if (Number.isFinite(product.rating) && Number.isInteger(product.reviewCount)) {
        const $reviews = $("#product-reviews").empty();

        for (let star = 1; star <= 5; star += 1) {
          $("<span>", {
            class: `las la-star${star <= Math.round(product.rating) ? " checked" : ""}`,
            "aria-hidden": "true"
          }).appendTo($reviews);
        }

        $("<strong>", { text: ` ${product.rating.toFixed(1)} ` }).appendTo($reviews);
        $("<em>", { text: `(${product.reviewCount} reviews)` }).appendTo($reviews);
        $reviews.prop("hidden", false);
      }
    })
    .fail(function (jqXHR, textStatus, errorThrown) {
      console.error("Product CSV could not be loaded.", errorThrown || textStatus);
      showLoadError("Product data could not be loaded. Please try again later.");
    });
});

$(function () {
  const $search = $("#search");

  if (!$search.length) {
    return;
  }

  const initialQuery = new URLSearchParams(window.location.search).get("search") ?? "";
  $search.val(initialQuery);
  const $catalog = $(".all-products");

  if (!$catalog.length) {
    const $featuredCards = $(".featured-products .card");

    $search.on("input", function () {
      const query = String($(this).val() ?? "").trim().toLowerCase();

      $featuredCards.each(function () {
        const productText = $(this).find("h3, .price").text().toLowerCase();
        $(this).toggle(productText.includes(query));
      });
    });

    $search.on("keydown", function (event) {
      if (event.key === "Enter") {
        const query = String($(this).val() ?? "").trim();

        if (query) {
          event.preventDefault();
          window.location.href = `products.html?search=${encodeURIComponent(query)}`;
        }
      }
    });

    return;
  }

  let $cards = $catalog.children(".card");
  let catalogReady = $cards.length > 0;
  const $filters = $(".filter-group [data-filter]");
  const $sort = $(".sort-select");
  const $pagination = $(".pagination");
  const $pageButtons = $pagination.find("[data-page]");
  const $previous = $pagination.find('[data-page-action="previous"]');
  const $next = $pagination.find('[data-page-action="next"]');
  const $noResults = $("#no-results");
  const $filterStatus = $("#filter-status");
  const productsPerPage = 3;
  let activeFilter = "all";
  let currentPage = 1;

  function getProductName(card) {
    return $(card).find("h3").text().trim();
  }

  function getProductPrice(card) {
    const price = $(card).find(".price").text().replace(/[^0-9.]/g, "");
    return Number.parseFloat(price) || 0;
  }

  function compareProducts(first, second) {
    const sortOrder = $sort.val();
    const nameOrder = getProductName(first).localeCompare(getProductName(second));

    if (sortOrder === "price-up") {
      return getProductPrice(first) - getProductPrice(second) || nameOrder;
    }

    if (sortOrder === "price-down") {
      return getProductPrice(second) - getProductPrice(first) || nameOrder;
    }

    return sortOrder === "reverse-alphabetical" ? -nameOrder : nameOrder;
  }

  function renderProducts() {
    if (!catalogReady) {
      return;
    }

    const query = String($search.val() ?? "").trim().toLowerCase();
    const orderedCards = $cards.get().sort(compareProducts);
    const matchingCards = orderedCards.filter(function (card) {
      const categories = String($(card).attr("data-categories") ?? "").split(/\s+/);
      const matchesFilter = activeFilter === "all" || categories.includes(activeFilter);
      const productText = $(card).find("h3, .price").text().toLowerCase();
      const matchesSearch = productText.includes(query);

      return matchesFilter && matchesSearch;
    });
    const pageCount = Math.max(1, Math.ceil(matchingCards.length / productsPerPage));

    currentPage = Math.min(currentPage, pageCount);
    $catalog.append(orderedCards);
    $cards.hide();
    $(matchingCards.slice((currentPage - 1) * productsPerPage, currentPage * productsPerPage)).show();

    $pageButtons.each(function () {
      const page = Number($(this).attr("data-page"));
      const isCurrentPage = page === currentPage;

      $(this)
        .prop("hidden", page > pageCount)
        .toggleClass("active", isCurrentPage)
        .attr("aria-current", isCurrentPage ? "page" : null);
    });
    $previous.prop("disabled", currentPage === 1);
    $next.prop("disabled", currentPage === pageCount);
    $noResults.prop("hidden", matchingCards.length !== 0);

    if (matchingCards.length === 0) {
      $filterStatus.text("No products match your search and filters.");
    } else {
      const firstProduct = (currentPage - 1) * productsPerPage + 1;
      const lastProduct = Math.min(currentPage * productsPerPage, matchingCards.length);
      $filterStatus.text(`Showing products ${firstProduct} through ${lastProduct} of ${matchingCards.length}.`);
    }
  }

  function initializeCatalog() {
    if (catalogReady) {
      return;
    }

    $cards = $catalog.children(".card");
    catalogReady = $cards.length > 0;

    if (catalogReady) {
      renderProducts();
    }
  }

  $search.on("input", function () {
    currentPage = 1;
    renderProducts();
  });

  $filters.on("click", function () {
    activeFilter = String($(this).attr("data-filter"));
    currentPage = 1;
    $filters.removeClass("active").attr("aria-pressed", "false");
    $(this).addClass("active").attr("aria-pressed", "true");
    renderProducts();
  });

  $sort.on("change", function () {
    currentPage = 1;
    renderProducts();
  });

  $pagination.on("click", "[data-page]", function () {
    currentPage = Number($(this).attr("data-page"));
    renderProducts();
  });

  $previous.add($next).on("click", function () {
    currentPage += this === $previous[0] ? -1 : 1;
    renderProducts();
  });

  if (catalogReady) {
    renderProducts();
  } else {
    $(document).one("products:loaded", initializeCatalog);
    initializeCatalog();
  }
});