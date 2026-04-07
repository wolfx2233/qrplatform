export default (sequelize, DataTypes) => {
  return sequelize.define('Order', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    session_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    total_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0.00
    },
    status: {
      type: DataTypes.ENUM('PLACED', 'PREPARING', 'SERVED', 'COMPLETED'),
      defaultValue: 'PLACED'
    },
    payment_status: {
      type: DataTypes.ENUM('PENDING', 'PAID', 'FAILED'),
      defaultValue: 'PENDING'
    },
    payment_method: DataTypes.STRING,
    special_notes: DataTypes.TEXT,
  }, {
    tableName: 'orders',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
    indexes: [
      // Speed up getSessionOrders (Customer view)
      { fields: ['session_id'] },
      // Speed up Dashboard stats and Recent Activity sorting
      { fields: ['status', 'created_at'] },
      // Optimize revenue calculations
      { fields: ['created_at'] }
    ]
  });
};