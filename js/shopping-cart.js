/**
 * WindLoadCalc Unified Shopping Cart System
 * Allows users to add multiple subscriptions to cart and checkout once
 */

const CART_STORAGE_KEY = 'windloadcalc_cart';
const BUNDLE_DISCOUNT_PERCENT = 15;
const BUNDLE_DISCOUNT_MONTHS = 12;

// Product catalog with all available subscriptions
const PRODUCT_CATALOG = {
    // Building Intelligence Platform
    'bip_starter': {
        name: 'Building Intelligence Platform - Starter',
        shortName: 'BIP Starter',
        category: 'bip',
        monthlyPrice: 29,
        annualPrice: 300,
        features: ['1 user', '50 calculations/month', 'All 5 features', 'Email support']
    },
    'bip_pro': {
        name: 'Building Intelligence Platform - Pro',
        shortName: 'BIP Pro',
        category: 'bip',
        monthlyPrice: 79,
        annualPrice: 804,
        features: ['5 users', '250 calculations/month', 'Priority support', 'Team features']
    },
    'bip_premium': {
        name: 'Building Intelligence Platform - Premium',
        shortName: 'BIP Premium',
        category: 'bip',
        monthlyPrice: 149,
        annualPrice: 1524,
        features: ['15 users', 'Unlimited calculations', 'Hurricane Intelligence AI', 'API access']
    },

    // Wind Load Calculators
    'cc_walls_starter': {
        name: 'Windows, Doors & Shutters Calculator - Starter',
        shortName: 'Calculator Starter',
        category: 'calculator',
        monthlyPrice: 35,
        annualPrice: 336,
        features: ['1 user', '100 calculations/month', 'PDF exports', 'Email support']
    },
    'cc_walls_pro': {
        name: 'Windows, Doors & Shutters Calculator - Pro',
        shortName: 'Calculator Pro',
        category: 'calculator',
        monthlyPrice: 59,
        annualPrice: 564,
        features: ['5 users', '500 calculations/month', 'Priority support', 'Team features']
    },
    'cc_walls_premium': {
        name: 'Windows, Doors & Shutters Calculator - Premium',
        shortName: 'Calculator Premium',
        category: 'calculator',
        monthlyPrice: 149,
        annualPrice: 1428,
        features: ['10 users', 'Unlimited calculations', 'Priority support', 'API access']
    },

    // MWFRS Buildings — LIVE (2026-07-07). Directional + Envelope. Annual = Save 20% (x9.6),
    // matches the live Stripe prices + prod DB. Keep in sync with shop/mwfrs.html + Stripe.
    'mwfrs_starter': {
        name: 'MWFRS Buildings - Starter',
        shortName: 'MWFRS Starter',
        category: 'calculator',
        monthlyPrice: 35,
        annualPrice: 336,
        features: ['1 user', 'Directional (Ch 27) + Envelope (Ch 28)', '100 calculations/month', 'PDF reports']
    },
    'mwfrs_pro': {
        name: 'MWFRS Buildings - Pro',
        shortName: 'MWFRS Pro',
        category: 'calculator',
        monthlyPrice: 59,
        annualPrice: 564,
        features: ['Up to 5 users', '500 calculations/month', 'Priority support', 'Team dashboard']
    },
    'mwfrs_premium': {
        name: 'MWFRS Buildings - Premium',
        shortName: 'MWFRS Premium',
        category: 'calculator',
        monthlyPrice: 149,
        annualPrice: 1428,
        features: ['Up to 10 users', 'Unlimited calculations', 'Phone support', 'API access']
    },

    // C&C Roofs — 3 seat tiers (one subscription unlocks all 6 roof types)
    'cc_roofs_starter': {
        name: 'C&C Roofs - Starter',
        shortName: 'C&C Roofs Starter',
        category: 'calculator',
        monthlyPrice: 35,
        annualPrice: 336,
        features: ['All 6 roof types (flat, gable, hip, monoslope, multi-span, sawtooth)', '1 user', '100 calculations/month', 'Permit-ready Engineering Reports']
    },
    'cc_roofs_pro': {
        name: 'C&C Roofs - Pro',
        shortName: 'C&C Roofs Pro',
        category: 'calculator',
        monthlyPrice: 59,
        annualPrice: 564,
        features: ['All 6 roof types', 'Up to 5 users', '500 calculations/month', 'Priority support · team dashboard']
    },
    'cc_roofs_premium': {
        name: 'C&C Roofs - Premium',
        shortName: 'C&C Roofs Premium',
        category: 'calculator',
        monthlyPrice: 149,
        annualPrice: 1428,
        features: ['All 6 roof types', 'Up to 10 users', 'Unlimited calculations', 'Phone support · custom branding']
    },

    // Other Structures — three seat tiers (ASCE 7-22 Ch 29: signs, freestanding walls,
    // rooftop equipment, chimneys & tanks, trussed towers)
    'cc_other_structures_starter': {
        name: 'Other Structures - Starter',
        shortName: 'Other Structures Starter',
        category: 'calculator',
        monthlyPrice: 35,
        annualPrice: 336,
        features: ['All 6 Ch 29 calculators', '1 user', '100 calculations/month', 'Email support']
    },
    'cc_other_structures_pro': {
        name: 'Other Structures - Pro',
        shortName: 'Other Structures Pro',
        category: 'calculator',
        monthlyPrice: 59,
        annualPrice: 564,
        features: ['All 6 Ch 29 calculators', 'Up to 5 users', '500 calculations/month', 'Priority support · team dashboard']
    },
    'cc_other_structures_premium': {
        name: 'Other Structures - Premium',
        shortName: 'Other Structures Premium',
        category: 'calculator',
        monthlyPrice: 149,
        annualPrice: 1428,
        features: ['All 6 Ch 29 calculators', 'Up to 10 users', 'Unlimited calculations', 'Phone support · custom branding']
    },
    'cc_specialty_starter': {
        name: 'Specialty Components - Starter',
        shortName: 'Specialty Starter',
        category: 'calculator',
        monthlyPrice: 35,
        annualPrice: 336,
        features: ['1 user', '100 calculations/month', 'Parapets & attached canopies (Ch 30 C&C)', 'Email support']
    },
    'cc_specialty_pro': {
        name: 'Specialty Components - Pro',
        shortName: 'Specialty Pro',
        category: 'calculator',
        monthlyPrice: 59,
        annualPrice: 564,
        features: ['5 users', '500 calculations/month', 'Parapets & attached canopies (Ch 30 C&C)', 'Priority support']
    },
    'cc_specialty_premium': {
        name: 'Specialty Components - Premium',
        shortName: 'Specialty Premium',
        category: 'calculator',
        monthlyPrice: 149,
        annualPrice: 1428,
        features: ['10 users', 'Unlimited calculations', 'Parapets & attached canopies (Ch 30 C&C)', 'Phone support']
    },

    // Open Structures — free-standing canopies & free roofs (ASCE 7-22 §27.3 open buildings + §30.5 C&C).
    // LIVE (program #6): all three seat tiers are purchasable (no comingSoon flag). Pro/Premium tier prices
    // mirror the live sibling ladder (Other Structures / Specialty): Pro $59/$564, Premium $149/$1428. The
    // real price the customer pays is computed by the volume-curve engine (pricing-engine.js) from the
    // program COUNT — these per-item prices are only used by the legacy cart renderer (cart.html overrides
    // updateCartDisplay with the curve). Cards add with billingCycle 'monthly'.
    'cc_open_structures_starter': {
        name: 'Open Structures - Starter',
        shortName: 'Open Structures Starter',
        category: 'calculator',
        monthlyPrice: 35,
        features: ['Free-standing canopies & free roofs', '1 user', '100 calculations/month', 'Permit-ready Engineering Reports']
    },
    'cc_open_structures_pro': {
        name: 'Open Structures - Pro',
        shortName: 'Open Structures Pro',
        category: 'calculator',
        monthlyPrice: 59,
        annualPrice: 564,
        features: ['Free-standing canopies & free roofs', 'Up to 5 users', '500 calculations/month', 'Priority support · team dashboard']
    },
    'cc_open_structures_premium': {
        name: 'Open Structures - Premium',
        shortName: 'Open Structures Premium',
        category: 'calculator',
        monthlyPrice: 149,
        annualPrice: 1428,
        features: ['Free-standing canopies & free roofs', 'Up to 10 users', 'Unlimited calculations', 'Phone support · custom branding']
    },

    // Solar = TWO separate STANDALONE products (Greg 2026-11-27), priced OFF the volume
    // curve at their own fixed differential ladders. Annual = round(monthly×0.8)×12 (the
    // house "Save 20%, clean ×12" convention). Keep in sync with shop/solar-rooftop.html,
    // shop/solar-ground.html, Stripe, and the prod DB. NO comingSoon flag = sellable.
    // Rooftop PV — §29.4.3 tilted + §29.4.4 flush/parallel. 59 / 99 / 249 per month.
    'cc_solar_rooftop_starter': {
        name: 'Rooftop Solar Calculator - Starter',
        shortName: 'Rooftop Solar Starter',
        category: 'calculator',
        monthlyPrice: 59,
        annualPrice: 564,
        features: ['Rooftop PV wind + snow loads (§29.4.3/.4)', '1 user', '100 calculations/month', 'Permit-ready Engineering Reports']
    },
    'cc_solar_rooftop_pro': {
        name: 'Rooftop Solar Calculator - Pro',
        shortName: 'Rooftop Solar Pro',
        category: 'calculator',
        monthlyPrice: 99,
        annualPrice: 948,
        features: ['Rooftop PV wind + snow loads (§29.4.3/.4)', 'Up to 5 users', '500 calculations/month', 'Multi-array projects · priority support']
    },
    'cc_solar_rooftop_premium': {
        name: 'Rooftop Solar Calculator - Premium',
        shortName: 'Rooftop Solar Premium',
        category: 'calculator',
        monthlyPrice: 249,
        annualPrice: 2388,
        features: ['Rooftop PV wind + snow loads (§29.4.3/.4)', 'Up to 10 users', 'Unlimited calculations', 'Phone support · custom branding']
    },
    // Ground-Mount PV — §29.4.5. 99 / 169 / 429 per month.
    'cc_solar_ground_starter': {
        name: 'Ground-Mount Solar Calculator - Starter',
        shortName: 'Ground Solar Starter',
        category: 'calculator',
        monthlyPrice: 99,
        annualPrice: 948,
        features: ['Ground-mount PV wind + snow loads (§29.4.5)', '1 user', '100 calculations/month', 'Permit-ready Engineering Reports']
    },
    'cc_solar_ground_pro': {
        name: 'Ground-Mount Solar Calculator - Pro',
        shortName: 'Ground Solar Pro',
        category: 'calculator',
        monthlyPrice: 169,
        annualPrice: 1620,
        features: ['Ground-mount PV wind + snow loads (§29.4.5)', 'Up to 5 users', '500 calculations/month', 'Multi-array projects · priority support']
    },
    'cc_solar_ground_premium': {
        name: 'Ground-Mount Solar Calculator - Premium',
        shortName: 'Ground Solar Premium',
        category: 'calculator',
        monthlyPrice: 429,
        annualPrice: 4116,
        features: ['Ground-mount PV wind + snow loads (§29.4.5)', 'Up to 10 users', 'Unlimited calculations', 'Phone support · custom branding']
    }
};

/**
 * Shopping Cart Class
 */
class ShoppingCart {
    constructor() {
        this.items = this.loadCart();
        this.billingCycle = 'annual'; // default to annual for savings
        this.updateCartBadge();
    }

    /**
     * Load cart from localStorage
     */
    loadCart() {
        try {
            const saved = localStorage.getItem(CART_STORAGE_KEY);
            return saved ? JSON.parse(saved) : [];
        } catch (e) {
            console.error('Error loading cart:', e);
            return [];
        }
    }

    /**
     * Save cart to localStorage
     */
    saveCart() {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(this.items));
        this.updateCartBadge();
        this.updateCartDisplay();
    }

    /**
     * Add item to cart
     * Now allows same product with different billing cycles
     */
    addItem(productCode, billingCycle = 'annual') {
        const product = PRODUCT_CATALOG[productCode];
        if (!product) {
            console.error('Product not found:', productCode);
            return false;
        }

        if (product.comingSoon) {
            alert('This product is coming soon! Sign up for notifications.');
            return false;
        }

        // Check if EXACT same item (same product AND same billing cycle) already in cart
        const existingIndex = this.items.findIndex(
            item => item.productCode === productCode && item.billingCycle === billingCycle
        );

        if (existingIndex >= 0) {
            // Already have this exact item, notify user
            alert(`${product.shortName} (${billingCycle}) is already in your cart.`);
            return false;
        }

        // Check if same product with DIFFERENT billing cycle exists
        const differentCycleIndex = this.items.findIndex(
            item => item.productCode === productCode && item.billingCycle !== billingCycle
        );

        if (differentCycleIndex >= 0) {
            // Ask user if they want to replace or add both
            const existingCycle = this.items[differentCycleIndex].billingCycle;
            const replace = confirm(
                `You already have ${product.shortName} (${existingCycle}) in your cart.\n\n` +
                `Do you want to REPLACE it with ${billingCycle} billing?\n\n` +
                `Click OK to replace, or Cancel to keep both.`
            );

            if (replace) {
                this.items[differentCycleIndex].billingCycle = billingCycle;
                this.saveCart();
                this.showAddedNotification(`${product.shortName} updated to ${billingCycle}`);
                return true;
            }
            // Otherwise fall through and add both
        }

        // Add new item
        this.items.push({
            productCode: productCode,
            billingCycle: billingCycle,
            addedAt: Date.now()
        });

        this.saveCart();
        this.showAddedNotification(product.shortName);
        return true;
    }

    /**
     * Remove item from cart by product code AND billing cycle
     */
    removeItem(productCode, billingCycle = null) {
        if (billingCycle) {
            // Remove specific billing cycle
            this.items = this.items.filter(
                item => !(item.productCode === productCode && item.billingCycle === billingCycle)
            );
        } else {
            // Remove all instances of this product (legacy behavior)
            this.items = this.items.filter(item => item.productCode !== productCode);
        }
        this.saveCart();
    }

    /**
     * Clear entire cart
     */
    clearCart() {
        this.items = [];
        this.saveCart();
    }

    /**
     * Get cart item count
     */
    getItemCount() {
        return this.items.length;
    }

    /**
     * Check if bundle discount applies (BIP + Calculator)
     */
    hasBundleDiscount() {
        const hasBIP = this.items.some(item => PRODUCT_CATALOG[item.productCode]?.category === 'bip');
        const hasCalc = this.items.some(item => PRODUCT_CATALOG[item.productCode]?.category === 'calculator');
        return hasBIP && hasCalc;
    }

    /**
     * Calculate cart totals - separates monthly and annual items
     */
    calculateTotals() {
        const monthlyItems = [];
        const annualItems = [];
        let monthlySubtotal = 0;
        let annualSubtotal = 0;

        this.items.forEach(item => {
            const product = PRODUCT_CATALOG[item.productCode];
            if (!product) return;

            const itemDetail = {
                productCode: item.productCode,
                name: product.shortName,
                fullName: product.name,
                category: product.category,
                billingCycle: item.billingCycle,
                monthlyPrice: product.monthlyPrice,
                annualPrice: product.annualPrice,
                features: product.features || []
            };

            if (item.billingCycle === 'annual') {
                annualItems.push(itemDetail);
                annualSubtotal += product.annualPrice;
            } else {
                monthlyItems.push(itemDetail);
                monthlySubtotal += product.monthlyPrice;
            }
        });

        // Bundle discount only applies if both BIP and Calculator in same billing cycle
        // For simplicity, we'll skip bundle discount on mixed carts
        const bundleDiscount = 0;

        // Calculate totals
        const hasMonthly = monthlyItems.length > 0;
        const hasAnnual = annualItems.length > 0;
        const isMixed = hasMonthly && hasAnnual;

        // Total due today = annual upfront + first month
        const totalDueToday = annualSubtotal + monthlySubtotal;

        return {
            monthlyItems: monthlyItems,
            annualItems: annualItems,
            monthlySubtotal: monthlySubtotal,
            annualSubtotal: annualSubtotal,
            totalDueToday: totalDueToday,
            hasMonthly: hasMonthly,
            hasAnnual: hasAnnual,
            isMixed: isMixed,
            bundleDiscount: bundleDiscount,
            bundleDiscountPercent: this.hasBundleDiscount() ? BUNDLE_DISCOUNT_PERCENT : 0,
            itemCount: this.items.length,
            hasBundleDiscount: this.hasBundleDiscount()
        };
    }

    /**
     * Update cart badge in header
     */
    updateCartBadge() {
        const badge = document.getElementById('cart-badge');
        const count = this.getItemCount();

        if (badge) {
            badge.textContent = count;
            badge.style.display = count > 0 ? 'flex' : 'none';
        }

        // Update any cart count displays
        document.querySelectorAll('.cart-count').forEach(el => {
            el.textContent = count;
        });

        // Notify the site-wide header cart indicator (js/cart-indicator.js) so it refreshes
        // instantly on this page after an add/remove (other pages read localStorage on load).
        try { window.dispatchEvent(new CustomEvent('wlc-cart-updated')); } catch (e) {}
    }

    /**
     * Update cart display (for cart page or sidebar)
     * Shows separate sections for monthly and annual items
     */
    updateCartDisplay() {
        const cartContainer = document.getElementById('cart-items-container');
        if (!cartContainer) return;

        const totals = this.calculateTotals();

        if (totals.itemCount === 0) {
            cartContainer.innerHTML = `
                <div style="text-align: center; padding: 40px 20px; color: #64748b;">
                    <i class="fas fa-shopping-cart" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.3;"></i>
                    <p style="font-size: 1.1rem; margin-bottom: 1rem;">Your cart is empty</p>
                    <a href="wind-load-calculator-shop.html" style="color: #0018ff; font-weight: 600;">Browse Products</a>
                </div>
            `;
            return;
        }

        let html = '';

        // Helper function to render a single cart item
        const renderCartItem = (item, billingType) => {
            const price = billingType === 'annual' ? item.annualPrice : item.monthlyPrice;
            const priceLabel = billingType === 'annual' ? '/year' : '/month';

            return `
                <div class="cart-item" style="
                    background: white;
                    border: 1px solid #e5e7eb;
                    border-radius: 12px;
                    padding: 16px;
                    margin-bottom: 12px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                ">
                    <div style="flex: 1;">
                        <h4 style="margin: 0 0 4px 0; color: #1f2937; font-size: 1rem;">${item.name}</h4>
                        <div style="margin-top: 8px;">
                            ${(item.features || []).slice(0, 2).map(f => `
                                <span style="
                                    display: inline-block;
                                    background: #f0f9ff;
                                    color: #0369a1;
                                    padding: 2px 8px;
                                    border-radius: 4px;
                                    font-size: 0.75rem;
                                    margin-right: 4px;
                                    margin-bottom: 4px;
                                ">${f}</span>
                            `).join('')}
                        </div>
                    </div>
                    <div style="text-align: right; min-width: 100px;">
                        <div style="font-size: 1.2rem; font-weight: 700; color: #0018ff;">
                            $${price.toFixed(2)}
                        </div>
                        <div style="font-size: 0.8rem; color: #64748b;">${priceLabel}</div>
                        <button onclick="cart.removeItem('${item.productCode}', '${item.billingCycle}')" style="
                            background: none;
                            border: none;
                            color: #dc2626;
                            cursor: pointer;
                            font-size: 0.85rem;
                            margin-top: 8px;
                            padding: 4px 8px;
                        ">
                            <i class="fas fa-trash"></i> Remove
                        </button>
                    </div>
                </div>
            `;
        };

        // ANNUAL SECTION (if any annual items)
        if (totals.hasAnnual) {
            html += `
                <div class="cart-section annual-section" style="margin-bottom: 24px;">
                    <div style="
                        display: flex;
                        align-items: center;
                        gap: 8px;
                        margin-bottom: 12px;
                        padding-bottom: 8px;
                        border-bottom: 2px solid #10b981;
                    ">
                        <i class="fas fa-calendar-check" style="color: #10b981;"></i>
                        <h3 style="margin: 0; font-size: 1rem; color: #1f2937;">Annual Subscriptions</h3>
                        <span style="
                            background: #d1fae5;
                            color: #065f46;
                            padding: 2px 8px;
                            border-radius: 4px;
                            font-size: 0.75rem;
                            font-weight: 600;
                        ">Save ~15%</span>
                    </div>
                    <div class="cart-items">
            `;

            totals.annualItems.forEach(item => {
                html += renderCartItem(item, 'annual');
            });

            html += `
                    </div>
                    <div style="
                        background: #f0fdf4;
                        border-radius: 8px;
                        padding: 12px 16px;
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                    ">
                        <span style="color: #166534; font-weight: 500;">Annual Total (paid upfront)</span>
                        <span style="color: #166534; font-size: 1.2rem; font-weight: 700;">$${totals.annualSubtotal.toFixed(2)}</span>
                    </div>
                </div>
            `;
        }

        // MONTHLY SECTION (if any monthly items)
        if (totals.hasMonthly) {
            html += `
                <div class="cart-section monthly-section" style="margin-bottom: 24px;">
                    <div style="
                        display: flex;
                        align-items: center;
                        gap: 8px;
                        margin-bottom: 12px;
                        padding-bottom: 8px;
                        border-bottom: 2px solid #3b82f6;
                    ">
                        <i class="fas fa-sync-alt" style="color: #3b82f6;"></i>
                        <h3 style="margin: 0; font-size: 1rem; color: #1f2937;">Monthly Subscriptions</h3>
                        <span style="
                            background: #dbeafe;
                            color: #1e40af;
                            padding: 2px 8px;
                            border-radius: 4px;
                            font-size: 0.75rem;
                            font-weight: 600;
                        ">Flexible</span>
                    </div>
                    <div class="cart-items">
            `;

            totals.monthlyItems.forEach(item => {
                html += renderCartItem(item, 'monthly');
            });

            html += `
                    </div>
                    <div style="
                        background: #eff6ff;
                        border-radius: 8px;
                        padding: 12px 16px;
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                    ">
                        <span style="color: #1e40af; font-weight: 500;">Monthly Total (recurring)</span>
                        <span style="color: #1e40af; font-size: 1.2rem; font-weight: 700;">$${totals.monthlySubtotal.toFixed(2)}/mo</span>
                    </div>
                </div>
            `;
        }

        // MIXED CART WARNING BANNER
        if (totals.isMixed) {
            html += `
                <div style="
                    background: linear-gradient(135deg, #fef3c7, #fde68a);
                    border: 2px solid #f59e0b;
                    border-radius: 12px;
                    padding: 16px;
                    margin-top: 20px;
                    margin-bottom: 16px;
                ">
                    <div style="display: flex; align-items: flex-start; gap: 12px;">
                        <i class="fas fa-exclamation-triangle" style="color: #d97706; font-size: 1.5rem; margin-top: 2px;"></i>
                        <div>
                            <h4 style="margin: 0 0 8px 0; color: #92400e; font-size: 1rem;">Two-Step Checkout Required</h4>
                            <p style="margin: 0 0 8px 0; color: #78350f; font-size: 0.9rem; line-height: 1.5;">
                                Your cart contains both <strong>monthly</strong> and <strong>annual</strong> subscriptions.
                                Due to payment processor limitations, you'll complete <strong>two separate checkouts</strong>:
                            </p>
                            <ol style="margin: 0; padding-left: 20px; color: #78350f; font-size: 0.9rem; line-height: 1.6;">
                                <li><strong>First:</strong> Annual subscriptions ($${totals.annualSubtotal.toFixed(2)})</li>
                                <li><strong>Then:</strong> Monthly subscriptions ($${totals.monthlySubtotal.toFixed(2)}/mo)</li>
                            </ol>
                            <p style="margin: 8px 0 0 0; color: #92400e; font-size: 0.85rem;">
                                <i class="fas fa-info-circle"></i> Both will be under the same account.
                            </p>
                        </div>
                    </div>
                </div>
            `;
        }

        // TOTAL DUE TODAY SECTION
        html += `
            <div class="cart-summary" style="
                background: linear-gradient(135deg, #1e3a5f, #0f172a);
                border-radius: 12px;
                padding: 24px;
                margin-top: ${totals.isMixed ? '0' : '20px'};
                color: white;
            ">
                <h3 style="margin: 0 0 16px 0; font-size: 1.1rem; color: #94a3b8;">
                    <i class="fas fa-receipt"></i> Order Summary
                </h3>
        `;

        // Show breakdown if mixed cart
        if (totals.isMixed) {
            html += `
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px; color: #94a3b8;">
                    <span>Annual subscriptions (upfront)</span>
                    <span>$${totals.annualSubtotal.toFixed(2)}</span>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 16px; color: #94a3b8;">
                    <span>Monthly subscriptions (first month)</span>
                    <span>$${totals.monthlySubtotal.toFixed(2)}</span>
                </div>
            `;
        }

        html += `
                <div style="
                    display: flex;
                    justify-content: space-between;
                    padding-top: 16px;
                    border-top: 1px solid rgba(255,255,255,0.2);
                    font-size: 1.4rem;
                    font-weight: 700;
                ">
                    <span>Total Due Today</span>
                    <span style="color: #4ade80;">$${totals.totalDueToday.toFixed(2)}</span>
                </div>
        `;

        // Add note about recurring charges
        if (totals.hasMonthly) {
            html += `
                <p style="margin: 12px 0 0 0; font-size: 0.85rem; color: #94a3b8;">
                    <i class="fas fa-info-circle"></i>
                    Monthly subscriptions will renew at $${totals.monthlySubtotal.toFixed(2)}/month
                </p>
            `;
        }

        html += `
            </div>

            <!-- Promo Code Section -->
            <div id="promo-code-section" style="
                background: #f8fafc;
                border: 2px solid #e2e8f0;
                border-radius: 10px;
                padding: 16px;
                margin-top: 16px;
            ">
                <div onclick="togglePromoCode()" style="
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    cursor: pointer;
                    user-select: none;
                ">
                    <span style="color: #374151; font-weight: 600; font-size: 0.95rem;">
                        <i class="fas fa-tag" style="color: #6366f1; margin-right: 6px;"></i>
                        Have a discount code?
                    </span>
                    <i id="promo-toggle-icon" class="fas fa-chevron-down" style="color: #9ca3af; font-size: 0.8rem; transition: transform 0.3s;"></i>
                </div>
                <div id="promo-code-input-area" style="display: none; margin-top: 12px;">
                    <div style="
                        background: white;
                        border: 1px solid #e5e7eb;
                        border-radius: 8px;
                        padding: 14px;
                    ">
                        <p style="margin: 0 0 8px 0; color: #374151; font-size: 0.9rem; font-weight: 500;">
                            <i class="fas fa-check-circle" style="color: #10b981; margin-right: 4px;"></i>
                            Yes! Enter your code on the next page.
                        </p>
                        <p style="margin: 0; color: #64748b; font-size: 0.85rem; line-height: 1.5;">
                            After clicking <strong>"Pay Securely"</strong> below, you'll see an
                            <strong>"Add promotion code"</strong> link on the secure Stripe checkout page.
                            Click it, enter your code, and the discount will be applied before payment.
                        </p>
                    </div>
                </div>
            </div>

            <button onclick="cart.proceedToCheckout()" style="
                width: 100%;
                background: linear-gradient(135deg, #10b981, #059669);
                color: white;
                border: none;
                padding: 18px;
                border-radius: 8px;
                font-size: 1.2rem;
                font-weight: 600;
                cursor: pointer;
                margin-top: 20px;
                transition: all 0.3s;
                box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
            " onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 6px 20px rgba(16, 185, 129, 0.5)'" onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 12px rgba(16, 185, 129, 0.4)'">
                <i class="fas fa-lock"></i> Pay $${totals.totalDueToday.toFixed(2)} Securely
            </button>

            <p style="text-align: center; color: #64748b; font-size: 0.85rem; margin-top: 12px;">
                <i class="fas fa-shield-alt"></i> Secured by Stripe &bull; Cancel anytime
            </p>
        `;

        cartContainer.innerHTML = html;
    }

    /**
     * Show notification when item added
     */
    showAddedNotification(productName) {
        // Remove existing notification
        const existing = document.getElementById('cart-notification');
        if (existing) existing.remove();

        // Determine cart URL based on current location
        const isInShopSubfolder = window.location.pathname.includes('/shop/');
        const cartUrl = isInShopSubfolder ? '../cart.html' : 'cart.html';

        const notification = document.createElement('div');
        notification.id = 'cart-notification';
        notification.innerHTML = `
            <div style="
                position: fixed;
                top: 20px;
                right: 20px;
                background: #10b981;
                color: white;
                padding: 16px 24px;
                border-radius: 8px;
                box-shadow: 0 10px 40px rgba(0,0,0,0.3);
                z-index: 10000;
                animation: slideIn 0.3s ease-out;
                display: flex;
                align-items: center;
                gap: 12px;
            ">
                <i class="fas fa-check-circle" style="font-size: 1.5rem;"></i>
                <div>
                    <div style="font-weight: 600;">${productName} added to cart!</div>
                    <div style="font-size: 0.85rem; opacity: 0.9;">
                        ${this.getItemCount()} item${this.getItemCount() > 1 ? 's' : ''} in cart
                        ${this.hasBundleDiscount() ? ' - Bundle discount applied!' : ''}
                    </div>
                </div>
                <a href="${cartUrl}" style="
                    background: white;
                    color: #10b981;
                    padding: 6px 12px;
                    border-radius: 4px;
                    text-decoration: none;
                    font-weight: 600;
                    font-size: 0.85rem;
                ">View Cart</a>
            </div>
        `;

        document.body.appendChild(notification);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => notification.remove(), 300);
        }, 5000);
    }

    /**
     * Proceed to checkout with all items
     * Uses cart checkout endpoint to send ALL items to Stripe
     *
     * IMPORTANT: Stripe does NOT allow mixing monthly and annual subscriptions
     * in a single checkout session. If cart has mixed billing cycles, we must
     * checkout each billing cycle separately.
     */
    async proceedToCheckout() {
        if (this.items.length === 0) {
            alert('Your cart is empty. Please add products first.');
            return;
        }

        const totals = this.calculateTotals();

        // Check for mixed billing cycles - Stripe doesn't support this in one session
        if (totals.isMixed) {
            const proceed = confirm(
                `Your cart contains both monthly and annual subscriptions.\n\n` +
                `Due to payment processor limitations, you'll need to complete two separate checkouts:\n\n` +
                `1. Annual subscriptions: $${totals.annualSubtotal.toFixed(2)}\n` +
                `2. Monthly subscriptions: $${totals.monthlySubtotal.toFixed(2)}/month\n\n` +
                `Click OK to proceed with annual subscriptions first.`
            );

            if (!proceed) return;

            // Checkout annual items first, save monthly for after
            sessionStorage.setItem('pending_monthly_checkout', JSON.stringify(
                this.items.filter(item => item.billingCycle === 'monthly')
            ));
            // Also save the monthly amount for the success page
            sessionStorage.setItem('pending_monthly_amount', totals.monthlySubtotal.toFixed(2));

            // Only checkout annual items now - with split checkout info for Stripe message
            await this._doCheckout(
                this.items.filter(item => item.billingCycle === 'annual'),
                totals.annualSubtotal,
                {
                    part: 1,
                    total_parts: 2,
                    other_amount: totals.monthlySubtotal,
                    other_cycle: 'monthly'
                }
            );
            return;
        }

        // Single billing cycle - proceed normally
        await this._doCheckout(this.items, totals.totalDueToday);
    }

    /**
     * Internal checkout function - sends items to Stripe
     * @param {Array} items - Cart items to checkout
     * @param {number} expectedTotal - Expected total amount
     * @param {Object} splitCheckoutInfo - Optional info for split checkout messaging
     */
    async _doCheckout(items, expectedTotal, splitCheckoutInfo = null) {
        // Show loading state
        const checkoutBtn = document.querySelector('button[onclick="cart.proceedToCheckout()"]');
        if (checkoutBtn) {
            checkoutBtn.disabled = true;
            checkoutBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating checkout...';
        }

        try {
            const API_URL = 'https://api.windloadcalc.com';

            // Build request payload
            const payload = {
                cart_items: items,
                email: null  // Will be entered in Stripe checkout
            };

            // Add split checkout info if this is part of a split checkout
            if (splitCheckoutInfo) {
                payload.split_checkout_info = splitCheckoutInfo;
            }

            // Use cart checkout endpoint for items
            const response = await fetch(`${API_URL}/api/subscriptions/checkout-cart`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            console.log('Cart checkout response:', data);
            console.log('Items sent:', items.length);
            console.log('Expected total:', expectedTotal);

            if (data.success && data.checkout_url) {
                console.log(`✅ Checkout created for ${data.item_count} items, total: $${data.total_amount}`);

                // Clear the items that were sent to checkout from localStorage
                // This ensures cart is empty when they return
                const sentProductCodes = items.map(i => i.productCode + '_' + i.billingCycle);
                this.items = this.items.filter(item =>
                    !sentProductCodes.includes(item.productCode + '_' + item.billingCycle)
                );
                this.saveCart();

                window.location.href = data.checkout_url;
            } else {
                throw new Error(data.error || data.message || 'Failed to create checkout');
            }

        } catch (error) {
            console.error('Checkout error:', error);
            console.error('Full error details:', error.stack);
            alert(`Checkout failed: ${error.message}\n\nPlease try again or contact support.`);

            if (checkoutBtn) {
                checkoutBtn.disabled = false;
                checkoutBtn.innerHTML = `<i class="fas fa-lock"></i> Pay $${expectedTotal.toFixed(2)} Securely`;
            }
        }
    }
}

// Initialize cart globally
const cart = new ShoppingCart();

// Add animation styles
const cartStyles = document.createElement('style');
cartStyles.textContent = `
    @keyframes slideIn {
        from {
            opacity: 0;
            transform: translateX(100px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }

    .cart-badge {
        position: absolute;
        top: -8px;
        right: -8px;
        background: #dc2626;
        color: white;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.75rem;
        font-weight: 700;
    }
`;
document.head.appendChild(cartStyles);

// Promo code toggle
function togglePromoCode() {
    const area = document.getElementById('promo-code-input-area');
    const icon = document.getElementById('promo-toggle-icon');
    if (!area || !icon) return;

    if (area.style.display === 'none') {
        area.style.display = 'block';
        icon.style.transform = 'rotate(180deg)';
    } else {
        area.style.display = 'none';
        icon.style.transform = 'rotate(0deg)';
    }
}
window.togglePromoCode = togglePromoCode;

// Export for global use
window.WindLoadCart = cart;
window.cart = cart;
// Expose the catalog so the cart page can price standalone fixed-price products (solar) at
// their TRUE list price instead of the volume curve. Read-only reference — do not mutate.
window.PRODUCT_CATALOG = PRODUCT_CATALOG;
