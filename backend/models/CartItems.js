export default (sequelize, DataTypes) => {
  return sequelize.define('CartItem', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    cart_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    menu_item_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      validate: { min: 1 }
    },
  }, {
    tableName: 'cart_items',
    timestamps: false,
    indexes: [
      // CRITICAL: Optimizes the "Find existing item in cart" logic in addToCart
      {
        unique: true,
        fields: ['cart_id', 'menu_item_id']
      }
    ]
  });
};