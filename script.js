// Product Management System
(function() {
    // Sample product data
    const sampleProducts = [
        {
            id: 1,
            name: "MacBook Pro 16",
            category: "Laptops",
            price: 2399.99,
            quantity: 15,
            description: "Powerful laptop for professionals",
            image: "assets/macbook-pro-16.jpg"
        },
        {
            id: 2,
            name: "iPhone 14 Pro",
            category: "Phones",
            price: 999.99,
            quantity: 30,
            description: "Latest iPhone with advanced camera",
            image: "assets/iphone-14-pro.jpg"
        },
        {
            id: 3,
            name: "Sony WH-1000XM5",
            category: "Headphones",
            price: 349.99,
            quantity: 25,
            description: "Industry-leading noise canceling headphones",
            image: "assets/sony-wh1000xm5.jpg"
        },
        {
            id: 4,
            name: "Samsung Odyssey G9",
            category: "Monitors",
            price: 1299.99,
            quantity: 10,
            description: "49-inch super ultrawide gaming monitor",
            image: "assets/samsung-odyssey-g9.jpg"
        },
        {
            id: 5,
            name: "Logitech MX Keys",
            category: "Accessories",
            price: 99.99,
            quantity: 50,
            description: "Wireless illuminated keyboard",
            image: "assets/logitech-mx-keys.jpg"
        },
        {
            id: 6,
            name: "iPad Pro 12.9",
            category: "Tablets",
            price: 1099.99,
            quantity: 20,
            description: "Powerful tablet with M2 chip",
            image: "assets/ipad-pro-12-9.jpg"
        },
        {
            id: 7,
            name: "Apple Watch Series 8",
            category: "Wearables",
            price: 399.99,
            quantity: 35,
            description: "Advanced health and fitness tracking",
            image: "assets/apple-watch-series-8.jpg"
        },
        {
            id: 8,
            name: "Dell XPS 13",
            category: "Laptops",
            price: 1199.99,
            quantity: 18,
            description: "Compact and powerful ultrabook",
            image: "assets/dell-xps-13.jpg"
        },
        {
            id: 9,
            name: "Samsung Galaxy S23",
            category: "Phones",
            price: 799.99,
            quantity: 28,
            description: "Android flagship phone with great camera",
            image: "assets/samsung-galaxy-s23.jpg"
        },
        {
            id: 10,
            name: "Bose QuietComfort 45",
            category: "Headphones",
            price: 329.99,
            quantity: 22,
            description: "Comfortable noise canceling headphones",
            image: "assets/bose-quietcomfort-45.jpg"
        }
    ];

    // App state
    const state = {
        products: [],
        currentPage: 1,
        itemsPerPage: 10,
        sortField: 'name',
        sortDirection: 'asc',
        searchQuery: '',
        categoryFilter: '',
        categories: ['Laptops', 'Phones', 'Headphones', 'Monitors', 'Accessories', 'Tablets', 'Wearables'],
        currentProductId: null
    };

    // DOM Elements
    const elements = {
        productsTableBody: document.getElementById('productsTableBody'),
        pagination: document.getElementById('pagination'),
        totalProducts: document.getElementById('totalProducts'),
        inventoryValue: document.getElementById('inventoryValue'),
        categoryChart: document.getElementById('categoryChart'),
        searchInput: document.getElementById('searchInput'),
        categoryFilter: document.getElementById('categoryFilter'),
        sortBy: document.getElementById('sortBy'),
        addProductBtn: document.getElementById('addProductBtn'),
        exportCSVBtn: document.getElementById('exportCSVBtn'),
        resetDataBtn: document.getElementById('resetDataBtn'),
        productModal: document.getElementById('productModal'),
        confirmationModal: document.getElementById('confirmationModal'),
        productForm: document.getElementById('productForm'),
        modalTitle: document.getElementById('modalTitle'),
        productId: document.getElementById('productId'),
        productName: document.getElementById('productName'),
        productCategory: document.getElementById('productCategory'),
        productPrice: document.getElementById('productPrice'),
        productQuantity: document.getElementById('productQuantity'),
        productDescription: document.getElementById('productDescription'),
        productImage: document.getElementById('productImage'),
        cancelBtn: document.getElementById('cancelBtn'),
        closeBtns: document.querySelectorAll('.close-btn'),
        cancelDeleteBtn: document.getElementById('cancelDeleteBtn'),
        confirmDeleteBtn: document.getElementById('confirmDeleteBtn'),
        toast: document.getElementById('toast')
    };

    // Initialize the application
    function initApp() {
        loadProducts();
        populateCategoryFilters();
        renderProducts();
        updateDashboard();
        setupEventListeners();
        setupChart();
    }

    // Load products from localStorage or use sample data
    function loadProducts() {
        const storedProducts = localStorage.getItem('products');
        if (storedProducts) {
            state.products = JSON.parse(storedProducts);
        } else {
            state.products = sampleProducts.map(product => ({...product}));
            saveProducts();
        }
    }

    // Save products to localStorage
    function saveProducts() {
        localStorage.setItem('products', JSON.stringify(state.products));
    }

    // Populate category filters
    function populateCategoryFilters() {
        // Clear existing options (except the first one)
        while (elements.categoryFilter.options.length > 1) {
            elements.categoryFilter.remove(1);
        }
        
        while (elements.productCategory.options.length > 1) {
            elements.productCategory.remove(1);
        }

        // Populate category filter dropdown
        state.categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            elements.categoryFilter.appendChild(option);
        });

        // Populate product category dropdown
        state.categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            elements.productCategory.appendChild(option);
        });
    }

    // Filter and sort products based on current state
    function getFilteredAndSortedProducts() {
        let filteredProducts = state.products.filter(product => {
            const matchesSearch = product.name.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
                                product.description.toLowerCase().includes(state.searchQuery.toLowerCase());
            const matchesCategory = !state.categoryFilter || product.category === state.categoryFilter;
            return matchesSearch && matchesCategory;
        });

        // Sort products
        filteredProducts.sort((a, b) => {
            let valueA = a[state.sortField];
            let valueB = b[state.sortField];

            if (typeof valueA === 'string') valueA = valueA.toLowerCase();
            if (typeof valueB === 'string') valueB = valueB.toLowerCase();

            if (valueA < valueB) return state.sortDirection === 'asc' ? -1 : 1;
            if (valueA > valueB) return state.sortDirection === 'asc' ? 1 : -1;
            return 0;
        });

        return filteredProducts;
    }

    // Get products for current page
    function getProductsForCurrentPage() {
        const filteredProducts = getFilteredAndSortedProducts();
        const startIndex = (state.currentPage - 1) * state.itemsPerPage;
        return filteredProducts.slice(startIndex, startIndex + state.itemsPerPage);
    }

    // Render products table
    function renderProducts() {
        const products = getProductsForCurrentPage();
        const filteredProducts = getFilteredAndSortedProducts();
        const totalPages = Math.ceil(filteredProducts.length / state.itemsPerPage);

        // Adjust current page if needed
        if (state.currentPage > totalPages && totalPages > 0) {
            state.currentPage = totalPages;
            renderProducts();
            return;
        }

        // Clear table body
        elements.productsTableBody.innerHTML = '';

        if (products.length === 0) {
            const emptyRow = document.createElement('tr');
            emptyRow.innerHTML = `
                <td colspan="7">
                    <div class="empty-state">
                        <i class="fas fa-box-open"></i>
                        <p>No products found. Try adjusting your search or add a new product.</p>
                    </div>
                </td>
            `;
            elements.productsTableBody.appendChild(emptyRow);
        } else {
            // Add products to table
            products.forEach(product => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td data-label="Name">${product.name}</td>
                    <td data-label="Category">${product.category}</td>
                    <td data-label="Price">$${product.price.toFixed(2)}</td>
                    <td data-label="Quantity">${product.quantity}</td>
                    <td data-label="Description">${product.description}</td>
                    <td data-label="Image">
                        <img src="${product.image}" alt="${product.name}" class="product-img" onerror="this.src='https://via.placeholder.com/50?text=No+Image'">
                    </td>
                    <td data-label="Actions">
                        <div class="action-buttons">
                            <button class="action-btn edit-btn" data-id="${product.id}">
                                <i class="fas fa-edit"></i> Edit
                            </button>
                            <button class="action-btn danger delete-btn" data-id="${product.id}">
                                <i class="fas fa-trash"></i> Delete
                            </button>
                        </div>
                    </td>
                `;
                elements.productsTableBody.appendChild(row);
            });
        }

        // Render pagination
        renderPagination(totalPages);
    }

    // Render pagination controls
    function renderPagination(totalPages) {
        elements.pagination.innerHTML = '';

        if (totalPages <= 1) return;

        // Previous button
        const prevButton = document.createElement('button');
        prevButton.innerHTML = '&laquo;';
        prevButton.disabled = state.currentPage === 1;
        prevButton.addEventListener('click', () => {
            if (state.currentPage > 1) {
                state.currentPage--;
                renderProducts();
            }
        });
        elements.pagination.appendChild(prevButton);

        // Page buttons
        for (let i = 1; i <= totalPages; i++) {
            const pageButton = document.createElement('button');
            pageButton.textContent = i;
            pageButton.classList.toggle('active', i === state.currentPage);
            pageButton.addEventListener('click', () => {
                state.currentPage = i;
                renderProducts();
            });
            elements.pagination.appendChild(pageButton);
        }

        // Next button
        const nextButton = document.createElement('button');
        nextButton.innerHTML = '&raquo;';
        nextButton.disabled = state.currentPage === totalPages;
        nextButton.addEventListener('click', () => {
            if (state.currentPage < totalPages) {
                state.currentPage++;
                renderProducts();
            }
        });
        elements.pagination.appendChild(nextButton);
    }

    // Update dashboard with summary data
    function updateDashboard() {
        const totalProducts = state.products.length;
        const inventoryValue = state.products.reduce((total, product) => total + (product.price * product.quantity), 0);
        
        elements.totalProducts.textContent = totalProducts;
        elements.inventoryValue.textContent = `$${inventoryValue.toFixed(2)}`;
        
        updateChart();
    }

    // Setup the category distribution chart
    function setupChart() {
        updateChart();
    }

    // Update the category distribution chart
    function updateChart() {
        const ctx = elements.categoryChart.getContext('2d');
        const categoryCounts = {};
        
        // Count products by category
        state.products.forEach(product => {
            categoryCounts[product.category] = (categoryCounts[product.category] || 0) + 1;
        });
        
        // Prepare chart data
        const categories = Object.keys(categoryCounts);
        const counts = Object.values(categoryCounts);
        
        // Clear canvas
        ctx.clearRect(0, 0, elements.categoryChart.width, elements.categoryChart.height);
        
        if (categories.length === 0) return;
        
        // Set canvas dimensions
        elements.categoryChart.width = elements.categoryChart.offsetWidth;
        elements.categoryChart.height = elements.categoryChart.offsetHeight;
        
        const barWidth = (elements.categoryChart.width - 40) / categories.length;
        const maxCount = Math.max(...counts);
        const scale = (elements.categoryChart.height - 40) / (maxCount || 1);
        
        // Draw bars
        ctx.fillStyle = '#00CED1';
        categories.forEach((category, index) => {
            const barHeight = counts[index] * scale;
            const x = 20 + index * barWidth;
            const y = elements.categoryChart.height - 20 - barHeight;
            
            ctx.fillRect(x, y, barWidth - 10, barHeight);
            
            // Draw category label
            ctx.fillStyle = '#111';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(category, x + (barWidth - 10) / 2, elements.categoryChart.height - 5);
            
            // Draw count label
            ctx.fillText(counts[index].toString(), x + (barWidth - 10) / 2, y - 5);
        });
    }

    // Show modal for adding/editing product
    function showProductModal(productId = null) {
        elements.modalTitle.textContent = productId ? 'Edit Product' : 'Add Product';
        elements.productId.value = productId || '';
        
        if (productId) {
            const product = state.products.find(p => p.id === parseInt(productId));
            if (product) {
                elements.productName.value = product.name;
                elements.productCategory.value = product.category;
                elements.productPrice.value = product.price;
                elements.productQuantity.value = product.quantity;
                elements.productDescription.value = product.description;
                elements.productImage.value = product.image;
            }
        } else {
            elements.productForm.reset();
        }
        
        elements.productModal.classList.add('active');
        elements.productName.focus();
    }

    // Hide modal
    function hideProductModal() {
        elements.productModal.classList.remove('active');
    }

    // Show confirmation modal for deletion
    function showConfirmationModal(productId) {
        state.currentProductId = productId;
        elements.confirmationModal.classList.add('active');
    }

    // Hide confirmation modal
    function hideConfirmationModal() {
        elements.confirmationModal.classList.remove('active');
    }

    // Add a new product
    function addProduct(productData) {
        // Generate a unique ID
        const newId = state.products.length > 0 ? Math.max(...state.products.map(p => p.id)) + 1 : 1;
        
        const newProduct = {
            id: newId,
            name: productData.name,
            category: productData.category,
            price: parseFloat(productData.price),
            quantity: parseInt(productData.quantity),
            description: productData.description,
            image: productData.image || `assets/placeholder-${newId}.jpg`
        };
        
        state.products.push(newProduct);
        saveProducts();
        renderProducts();
        updateDashboard();
        showToast('Product added successfully!');
    }

    // Update an existing product
    function updateProduct(productId, productData) {
        const index = state.products.findIndex(p => p.id === parseInt(productId));
        
        if (index !== -1) {
            state.products[index] = {
                ...state.products[index],
                name: productData.name,
                category: productData.category,
                price: parseFloat(productData.price),
                quantity: parseInt(productData.quantity),
                description: productData.description,
                image: productData.image || state.products[index].image
            };
            
            saveProducts();
            renderProducts();
            updateDashboard();
            showToast('Product updated successfully!');
        }
    }

    // Delete a product
    function deleteProduct(productId) {
        state.products = state.products.filter(p => p.id !== parseInt(productId));
        saveProducts();
        renderProducts();
        updateDashboard();
        showToast('Product deleted successfully!');
    }

    // Export products to CSV
    function exportToCSV() {
        const filteredProducts = getFilteredAndSortedProducts();
        
        if (filteredProducts.length === 0) {
            showToast('No products to export!', true);
            return;
        }
        
        // CSV headers
        let csv = 'Name,Category,Price,Quantity,Description,Image\n';
        
        // CSV rows
        filteredProducts.forEach(product => {
            csv += `"${product.name}","${product.category}",${product.price},${product.quantity},"${product.description}","${product.image}"\n`;
        });
        
        // Create download link
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'products.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        showToast('CSV exported successfully!');
    }

    // Reset to sample data
    function resetSampleData() {
        state.products = sampleProducts.map(product => ({...product}));
        saveProducts();
        state.currentPage = 1;
        state.searchQuery = '';
        state.categoryFilter = '';
        state.sortField = 'name';
        state.sortDirection = 'asc';
        
        // Reset UI elements
        elements.searchInput.value = '';
        elements.categoryFilter.value = '';
        elements.sortBy.value = 'name';
        
        renderProducts();
        updateDashboard();
        showToast('Sample data reset successfully!');
    }

    // Show toast notification
    function showToast(message, isError = false) {
        elements.toast.textContent = message;
        elements.toast.className = isError ? 'toast error show' : 'toast show';
        
        setTimeout(() => {
            elements.toast.className = 'toast';
        }, 3000);
    }

    // Setup event listeners
    function setupEventListeners() {
        // Search input
        elements.searchInput.addEventListener('input', (e) => {
            state.searchQuery = e.target.value;
            state.currentPage = 1;
            renderProducts();
        });

        // Category filter
        elements.categoryFilter.addEventListener('change', (e) => {
            state.categoryFilter = e.target.value;
            state.currentPage = 1;
            renderProducts();
        });

        // Sort by
        elements.sortBy.addEventListener('change', (e) => {
            state.sortField = e.target.value;
            renderProducts();
        });

        // Table header sorting
        document.querySelectorAll('th[data-sort]').forEach(header => {
            header.addEventListener('click', () => {
                const field = header.getAttribute('data-sort');
                if (state.sortField === field) {
                    state.sortDirection = state.sortDirection === 'asc' ? 'desc' : 'asc';
                } else {
                    state.sortField = field;
                    state.sortDirection = 'asc';
                }
                renderProducts();
            });
        });

        // Add product button
        elements.addProductBtn.addEventListener('click', () => {
            showProductModal();
        });

        // Export CSV button
        elements.exportCSVBtn.addEventListener('click', () => {
            exportToCSV();
        });

        // Reset data button
        elements.resetDataBtn.addEventListener('click', () => {
            resetSampleData();
        });

        // Product form submission
        elements.productForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const productData = {
                name: elements.productName.value,
                category: elements.productCategory.value,
                price: elements.productPrice.value,
                quantity: elements.productQuantity.value,
                description: elements.productDescription.value,
                image: elements.productImage.value
            };
            
            if (elements.productId.value) {
                updateProduct(elements.productId.value, productData);
            } else {
                addProduct(productData);
            }
            
            hideProductModal();
        });

        // Cancel button
        elements.cancelBtn.addEventListener('click', () => {
            hideProductModal();
        });

        // Close buttons
        elements.closeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                hideProductModal();
                hideConfirmationModal();
            });
        });

        // Edit and delete buttons (delegation)
        document.addEventListener('click', (e) => {
            // Edit button
            if (e.target.closest('.edit-btn')) {
                const productId = e.target.closest('.edit-btn').getAttribute('data-id');
                showProductModal(productId);
            }
            
            // Delete button
            if (e.target.closest('.delete-btn')) {
                const productId = e.target.closest('.delete-btn').getAttribute('data-id');
                showConfirmationModal(productId);
            }
        });

        // Cancel delete button
        elements.cancelDeleteBtn.addEventListener('click', () => {
            hideConfirmationModal();
        });

        // Confirm delete button
        elements.confirmDeleteBtn.addEventListener('click', () => {
            deleteProduct(state.currentProductId);
            hideConfirmationModal();
        });

        // Close modals on overlay click
        document.querySelectorAll('.modal-overlay').forEach(overlay => {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    hideProductModal();
                    hideConfirmationModal();
                }
            });
        });

        // Keyboard navigation for modals
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                hideProductModal();
                hideConfirmationModal();
            }
        });

        // Window resize for chart
        window.addEventListener('resize', () => {
            updateChart();
        });
    }

    // Initialize the app when the DOM is loaded
    document.addEventListener('DOMContentLoaded', initApp);
})();