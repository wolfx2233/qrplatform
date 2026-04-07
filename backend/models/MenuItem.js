export default (sequelize, DataTypes) => {
  const MenuItem = sequelize.define('MenuItem', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING(150),
      allowNull: false,
      validate: { notEmpty: true }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: { min: 0 }
    },
    category: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: 'General'
    },
    image: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    images: {
      type: DataTypes.ARRAY(DataTypes.TEXT),
      defaultValue: []
    },
    tags: {
      type: DataTypes.ARRAY(DataTypes.TEXT),
      defaultValue: []
    },
    is_veg: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    is_popular: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    is_spicy: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    is_available: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    menu_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'menus',
        key: 'id'
      },
      onDelete: 'CASCADE'
    }
  }, {
    tableName: 'menu_items',
    timestamps: true,
    underscored: true,
    indexes: [
      // Optimizes fetching items for a specific category/menu
      { fields: ['menu_id', 'is_available'] },
      // Optimizes Dashboard "Recent Items"
      { fields: ['created_at'] },
      // Optimizes filtering by food type (Veg/Non-Veg)
      { fields: ['is_veg'] }
    ]
  });

  return MenuItem;
};