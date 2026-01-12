sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/routing/History",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], function (Controller, History, JSONModel, MessageToast, MessageBox) {
    "use strict";

    return Controller.extend("com.sap.product.crud.controller.ProductDetail", {

        onInit: function () {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("ProductDetail").attachPatternMatched(this._onObjectMatched, this);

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
        },

        _onObjectMatched: function (oEvent) {
            var sProductId = oEvent.getParameter("arguments").productId;
            var oProductsModel = this.getView().getModel("products");
            var aProducts = oProductsModel.getProperty("/products");

            var oProduct = aProducts.find(function (oProduct) {
                return oProduct.productId === sProductId;
            });

            if (oProduct) {
                var iIndex = aProducts.indexOf(oProduct);
                var sPath = "/products/" + iIndex;
                this.getView().bindElement({
                    path: sPath,
                    model: "products"
                });
            } else {
                // Product not found
                MessageBox.error(this.getView().getModel("i18n").getResourceBundle().getText("msgProductNotFound"));
                this.onNavBack();
            }
        },

        onNavBack: function () {
            var oHistory = History.getInstance();
            var sPreviousHash = oHistory.getPreviousHash();

            if (sPreviousHash !== undefined) {
                window.history.go(-1);
            } else {
                var oRouter = this.getOwnerComponent().getRouter();
                oRouter.navTo("ProductList", {}, true);
            }
        },

        onEditProduct: function () {
            var oBindingContext = this.getView().getBindingContext("products");
            if (oBindingContext) {
                this._openProductDialog(true, oBindingContext);
            }
        },

        _openProductDialog: function (bEdit, oBindingContext) {
            var oView = this.getView();
            var oDialogModel = this.getView().getModel("dialog");

            if (bEdit && oBindingContext) {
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

            this._oDialog.close();
        },

        _saveToLocalStorage: function () {
            var oProductsModel = this.getView().getModel("products");
            var oData = oProductsModel.getData();
            localStorage.setItem("productData", JSON.stringify(oData));
        },

        onCancelDialog: function () {
            this._oDialog.close();
        },

        onDeleteProduct: function () {
            var oBindingContext = this.getView().getBindingContext("products");
            if (!oBindingContext) {
                return;
            }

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
                oProductsModel.setProperty("/products", aProducts);
                this._saveToLocalStorage();
                MessageToast.show(this.getView().getModel("i18n").getResourceBundle().getText("msgProductDeleted"));
                
                // Navigate back to list after deletion
                this.onNavBack();
            }
        }
    });
});
