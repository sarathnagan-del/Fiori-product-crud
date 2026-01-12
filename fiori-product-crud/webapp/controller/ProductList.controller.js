sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/Sorter",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/m/ViewSettingsDialog",
    "sap/m/ViewSettingsItem"
], function (Controller, JSONModel, Filter, FilterOperator, Sorter, MessageToast, MessageBox, ViewSettingsDialog, ViewSettingsItem) {
    "use strict";

    return Controller.extend("com.sap.product.crud.controller.ProductList", {

        onInit: function () {
            // Initialize dialog model
            var oDialogModel = new JSONModel({
                title: "",
                productId: "",
                productName: "",
                category: "",
                price: 0,
                currency: "USD",
                quantity: 0,
                supplier: "",
                description: "",
                status: "Available",
                isEdit: false
            });
            this.getView().setModel(oDialogModel, "dialog");

            // Store active filters
            this._aActiveFilters = [];

            // Load data from localStorage if available
            this._loadFromLocalStorage();
        },

        _loadFromLocalStorage: function () {
            var oProductsModel = this.getView().getModel("products");
            var sStoredData = localStorage.getItem("productData");
            
            if (sStoredData) {
                try {
                    var oData = JSON.parse(sStoredData);
                    oProductsModel.setData(oData);
                } catch (e) {
                    console.error("Error loading from localStorage:", e);
                }
            }
        },

        _saveToLocalStorage: function () {
            var oProductsModel = this.getView().getModel("products");
            var oData = oProductsModel.getData();
            localStorage.setItem("productData", JSON.stringify(oData));
        },

        onSearch: function (oEvent) {
            var sQuery = oEvent.getParameter("query");
            this._sSearchQuery = sQuery;
            this._applyFilters();
        },

        onCategoryFilterChange: function (oEvent) {
            var sKey = oEvent.getParameter("selectedItem").getKey();
            this._sCategoryFilter = sKey;
            this._applyFilters();
        },

        onStatusFilterChange: function (oEvent) {
            var sKey = oEvent.getParameter("selectedItem").getKey();
            this._sStatusFilter = sKey;
            this._applyFilters();
        },

        _applyFilters: function () {
            var aFilters = [];

            // Search filter
            if (this._sSearchQuery && this._sSearchQuery.length > 0) {
                var aSearchFilters = [
                    new Filter("productId", FilterOperator.Contains, this._sSearchQuery),
                    new Filter("productName", FilterOperator.Contains, this._sSearchQuery),
                    new Filter("category", FilterOperator.Contains, this._sSearchQuery),
                    new Filter("supplier", FilterOperator.Contains, this._sSearchQuery)
                ];
                aFilters.push(new Filter({
                    filters: aSearchFilters,
                    and: false
                }));
            }

            // Category filter
            if (this._sCategoryFilter) {
                aFilters.push(new Filter("category", FilterOperator.EQ, this._sCategoryFilter));
            }

            // Status filter
            if (this._sStatusFilter) {
                aFilters.push(new Filter("status", FilterOperator.EQ, this._sStatusFilter));
            }

            // Apply additional filters from filter dialog
            if (this._aActiveFilters && this._aActiveFilters.length > 0) {
                aFilters = aFilters.concat(this._aActiveFilters);
            }

            var oTable = this.byId("productTable");
            var oBinding = oTable.getBinding("items");
            oBinding.filter(aFilters);
        },

        onOpenSortDialog: function () {
            var oView = this.getView();

            if (!this._oSortDialog) {
                this._oSortDialog = new ViewSettingsDialog({
                    title: this.getView().getModel("i18n").getResourceBundle().getText("dialogSort"),
                    sortItems: [
                        new ViewSettingsItem({
                            text: this.getView().getModel("i18n").getResourceBundle().getText("colProductId"),
                            key: "productId"
                        }),
                        new ViewSettingsItem({
                            text: this.getView().getModel("i18n").getResourceBundle().getText("colProductName"),
                            key: "productName",
                            selected: true
                        }),
                        new ViewSettingsItem({
                            text: this.getView().getModel("i18n").getResourceBundle().getText("colCategory"),
                            key: "category"
                        }),
                        new ViewSettingsItem({
                            text: this.getView().getModel("i18n").getResourceBundle().getText("colPrice"),
                            key: "price"
                        }),
                        new ViewSettingsItem({
                            text: this.getView().getModel("i18n").getResourceBundle().getText("colQuantity"),
                            key: "quantity"
                        }),
                        new ViewSettingsItem({
                            text: this.getView().getModel("i18n").getResourceBundle().getText("colStatus"),
                            key: "status"
                        })
                    ],
                    confirm: this.onSortConfirm.bind(this)
                });
                oView.addDependent(this._oSortDialog);
            }
            this._oSortDialog.open();
        },

        onSortConfirm: function (oEvent) {
            var oTable = this.byId("productTable");
            var mParams = oEvent.getParameters();
            var oBinding = oTable.getBinding("items");
            var sPath = mParams.sortItem.getKey();
            var bDescending = mParams.sortDescending;
            var aSorters = [];

            aSorters.push(new Sorter(sPath, bDescending));
            oBinding.sort(aSorters);
        },

        onOpenFilterDialog: function () {
            var oView = this.getView();

            if (!this._oFilterDialog) {
                this._oFilterDialog = new ViewSettingsDialog({
                    title: this.getView().getModel("i18n").getResourceBundle().getText("dialogFilter"),
                    filterItems: [
                        new sap.m.ViewSettingsFilterItem({
                            text: this.getView().getModel("i18n").getResourceBundle().getText("colCategory"),
                            key: "category",
                            multiSelect: false,
                            items: [
                                new ViewSettingsItem({
                                    text: "Electronics",
                                    key: "Electronics"
                                }),
                                new ViewSettingsItem({
                                    text: "Accessories",
                                    key: "Accessories"
                                }),
                                new ViewSettingsItem({
                                    text: "Furniture",
                                    key: "Furniture"
                                }),
                                new ViewSettingsItem({
                                    text: "Software",
                                    key: "Software"
                                }),
                                new ViewSettingsItem({
                                    text: "Office Supplies",
                                    key: "Office Supplies"
                                })
                            ]
                        }),
                        new sap.m.ViewSettingsFilterItem({
                            text: this.getView().getModel("i18n").getResourceBundle().getText("colStatus"),
                            key: "status",
                            multiSelect: false,
                            items: [
                                new ViewSettingsItem({
                                    text: "Available",
                                    key: "Available"
                                }),
                                new ViewSettingsItem({
                                    text: "Out of Stock",
                                    key: "Out of Stock"
                                }),
                                new ViewSettingsItem({
                                    text: "Discontinued",
                                    key: "Discontinued"
                                })
                            ]
                        })
                    ],
                    confirm: this.onFilterConfirm.bind(this),
                    reset: this.onFilterReset.bind(this)
                });
                oView.addDependent(this._oFilterDialog);
            }
            this._oFilterDialog.open();
        },

        onFilterConfirm: function (oEvent) {
            var aFilterItems = oEvent.getParameters().filterItems;
            this._aActiveFilters = [];

            aFilterItems.forEach(function (oItem) {
                var sKey = oItem.getParent().getKey();
                var sValue = oItem.getKey();
                this._aActiveFilters.push(new Filter(sKey, FilterOperator.EQ, sValue));
            }.bind(this));

            this._applyFilters();
        },

        onFilterReset: function () {
            this._aActiveFilters = [];
            this._applyFilters();
        },

        onSelectionChange: function (oEvent) {
            var oSelectedItem = oEvent.getParameter("listItem");
            if (oSelectedItem) {
                var oBindingContext = oSelectedItem.getBindingContext("products");
                var sProductId = oBindingContext.getProperty("productId");
                
                var oRouter = this.getOwnerComponent().getRouter();
                oRouter.navTo("ProductDetail", {
                    productId: sProductId
                });
            }
        },

        onProductPress: function (oEvent) {
            var oBindingContext = oEvent.getSource().getBindingContext("products");
            var sProductId = oBindingContext.getProperty("productId");
            
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("ProductDetail", {
                productId: sProductId
            });
        },

        onAddProduct: function () {
            this._openProductDialog(false, null);
        },

        onEditProduct: function (oEvent) {
            var oButton = oEvent.getSource();
            var oBindingContext = oButton.getBindingContext("products");
            this._openProductDialog(true, oBindingContext);
        },

        _openProductDialog: function (bEdit, oBindingContext) {
            var oView = this.getView();
            var oDialogModel = this.getView().getModel("dialog");

            if (bEdit && oBindingContext) {
                // Edit mode - populate dialog with existing data
                var oProduct = oBindingContext.getObject();
                oDialogModel.setData({
                    title: this.getView().getModel("i18n").getResourceBundle().getText("dialogTitleEdit"),
                    productId: oProduct.productId,
                    productName: oProduct.productName,
                    category: oProduct.category,
                    price: oProduct.price,
                    currency: oProduct.currency,
                    quantity: oProduct.quantity,
                    supplier: oProduct.supplier,
                    description: oProduct.description,
                    status: oProduct.status,
                    isEdit: true,
                    originalProductId: oProduct.productId
                });
            } else {
                // Create mode - reset dialog
                oDialogModel.setData({
                    title: this.getView().getModel("i18n").getResourceBundle().getText("dialogTitleAdd"),
                    productId: "",
                    productName: "",
                    category: "Electronics",
                    price: 0,
                    currency: "USD",
                    quantity: 0,
                    supplier: "",
                    description: "",
                    status: "Available",
                    isEdit: false
                });
            }

            // Create dialog if it doesn't exist
            if (!this._oDialog) {
                this._oDialog = sap.ui.xmlfragment(oView.getId(), "com.sap.product.crud.view.ProductDialog", this);
                oView.addDependent(this._oDialog);
            }

            this._oDialog.open();
        },

        onSaveProduct: function () {
            var oDialogModel = this.getView().getModel("dialog");
            var oDialogData = oDialogModel.getData();
            var oProductsModel = this.getView().getModel("products");
            var aProducts = oProductsModel.getProperty("/products");

            // Validate required fields
            if (!oDialogData.productId || !oDialogData.productName || !oDialogData.category || 
                !oDialogData.supplier || oDialogData.price <= 0) {
                MessageBox.error(this.getView().getModel("i18n").getResourceBundle().getText("msgValidationError"));
                return;
            }

            if (oDialogData.isEdit) {
                // Update existing product
                var iIndex = aProducts.findIndex(function (oProduct) {
                    return oProduct.productId === oDialogData.originalProductId;
                });

                if (iIndex !== -1) {
                    aProducts[iIndex] = {
                        productId: oDialogData.productId,
                        productName: oDialogData.productName,
                        category: oDialogData.category,
                        price: parseFloat(oDialogData.price),
                        currency: oDialogData.currency,
                        quantity: parseInt(oDialogData.quantity),
                        supplier: oDialogData.supplier,
                        description: oDialogData.description,
                        status: oDialogData.status,
                        lastModified: new Date().toISOString()
                    };
                    
                    oProductsModel.setProperty("/products", aProducts);
                    this._saveToLocalStorage();
                    MessageToast.show(this.getView().getModel("i18n").getResourceBundle().getText("msgProductUpdated"));
                }
            } else {
                // Check if product ID already exists
                var bExists = aProducts.some(function (oProduct) {
                    return oProduct.productId === oDialogData.productId;
                });

                if (bExists) {
                    MessageBox.error(this.getView().getModel("i18n").getResourceBundle().getText("msgProductIdExists"));
                    return;
                }

                // Add new product
                var oNewProduct = {
                    productId: oDialogData.productId,
                    productName: oDialogData.productName,
                    category: oDialogData.category,
                    price: parseFloat(oDialogData.price),
                    currency: oDialogData.currency,
                    quantity: parseInt(oDialogData.quantity),
                    supplier: oDialogData.supplier,
                    description: oDialogData.description,
                    status: oDialogData.status,
                    lastModified: new Date().toISOString()
                };

                aProducts.push(oNewProduct);
                this._saveToLocalStorage();
                oProductsModel.setProperty("/products", aProducts);
                MessageToast.show(this.getView().getModel("i18n").getResourceBundle().getText("msgProductCreated"));
            }

            this._oDialog.close();
        },

        onCancelDialog: function () {
            this._oDialog.close();
        },

        onDeleteProduct: function (oEvent) {
            var oButton = oEvent.getSource();
            var oBindingContext = oButton.getBindingContext("products");
            var sProductName = oBindingContext.getProperty("productName");
            var sProductId = oBindingContext.getProperty("productId");

            var that = this;
            MessageBox.confirm(
                this.getView().getModel("i18n").getResourceBundle().getText("msgDeleteConfirm", [sProductName]),
                {
                    title: this.getView().getModel("i18n").getResourceBundle().getText("msgDeleteTitle"),
                    onClose: function (oAction) {
                        if (oAction === MessageBox.Action.OK) {
                            that._deleteProduct(sProductId);
                        }
                    }
                }
            );
        },

        _deleteProduct: function (sProductId) {
            var oProductsModel = this.getView().getModel("products");
            var aProducts = oProductsModel.getProperty("/products");

            var iIndex = aProducts.findIndex(function (oProduct) {
                return oProduct.productId === sProductId;
            });

            if (iIndex !== -1) {
                aProducts.splice(iIndex, 1);
                this._saveToLocalStorage();
                oProductsModel.setProperty("/products", aProducts);
                MessageToast.show(this.getView().getModel("i18n").getResourceBundle().getText("msgProductDeleted"));
            }
        }
    });
});
