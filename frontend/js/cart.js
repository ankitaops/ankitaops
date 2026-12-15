// Cart page logic: renders items from localStorage ("myBag"), handles qty +/-, remove, clear, and checkout

document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('cart-container');
    const { getBag, saveBag, showToast } = window.TeaLeafBag;

    function renderCart() {
        const bag = getBag();

        if (!bag.length) {
            container.innerHTML = `
                <div class="cart-empty">
                    <h2>Bag is empty</h2>
                    <p style="margin-bottom:20px;color:#555;">Add some refreshing herbal teas to get started.</p>
                    <a href="shop.html" class="cart-btn">Continue Shopping</a>
                </div>
            `;
            return;
        }

        const total = bag.reduce((sum, item) => sum + Number(item.price) * (item.quantity || 1), 0);

        container.innerHTML = `
            <div class="cart-items">
                ${bag
                    .map(
                        (item, idx) => `
                    <div class="cart-item">
                        <div class="cart-item-info">
                            <img src="${item.image}" alt="${item.name}">
                            <div>
                                <h3 style="margin:0 0 4px;color:#1b4332;">${item.name}</h3>
                                <p style="margin:0;color:#2d6a4f;font-weight:600;">₹${Number(item.price).toLocaleString('en-IN')}</p>
                            </div>
                        </div>

                        <div class="cart-qty">
                            <button class="qty-dec" data-index="${idx}">-</button>
                            <span>${item.quantity || 1}</span>
                            <button class="qty-inc" data-index="${idx}">+</button>
                        </div>

                        <button class="cart-btn danger remove-item" data-index="${idx}">Remove</button>
                    </div>
                `
                    )
                    .join('')}
            </div>

            <div class="cart-summary">
                <div>
                    <p style="margin:0;color:#555;">Total Price</p>
                    <h2 style="margin:4px 0 0;color:#2d6a4f;">₹${total.toLocaleString('en-IN')}</h2>
                </div>
                <div class="cart-actions">
                    <button id="clear-bag-btn" class="cart-btn secondary">Clear Bag</button>
                    <button id="checkout-btn" class="cart-btn">Checkout</button>
                </div>
            </div>
        `;

        // Quantity -
        container.querySelectorAll('.qty-dec').forEach((btn) => {
            btn.addEventListener('click', () => {
                const idx = Number(btn.dataset.index);
                const current = getBag();
                if (current[idx].quantity > 1) {
                    current[idx].quantity -= 1;
                } else {
                    current.splice(idx, 1);
                }
                saveBag(current);
                renderCart();
            });
        });

        // Quantity +
        container.querySelectorAll('.qty-inc').forEach((btn) => {
            btn.addEventListener('click', () => {
                const idx = Number(btn.dataset.index);
                const current = getBag();
                current[idx].quantity = (current[idx].quantity || 1) + 1;
                saveBag(current);
                renderCart();
            });
        });

        // Remove item
        container.querySelectorAll('.remove-item').forEach((btn) => {
            btn.addEventListener('click', () => {
                const idx = Number(btn.dataset.index);
                const current = getBag();
                current.splice(idx, 1);
                saveBag(current);
                renderCart();
            });
        });

        // Clear Bag
        document.getElementById('clear-bag-btn').addEventListener('click', () => {
            saveBag([]);
            renderCart();
            showToast('Bag cleared');
        });

        // Checkout
        document.getElementById('checkout-btn').addEventListener('click', () => {
            saveBag([]);
            container.innerHTML = `
                <div class="cart-empty">
                    <h2>Order Placed Successfully</h2>
                    <p style="margin-bottom:20px;color:#555;">Thank you for shopping with TeaLeaf!</p>
                    <a href="shop.html" class="cart-btn">Continue Shopping</a>
                </div>
            `;
            showToast('Order Placed Successfully');
        });
    }

    renderCart();
});
