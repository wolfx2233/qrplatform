export default (sequelize, DataTypes) => {
  return sequelize.define('Session', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    restaurant_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    qr_token_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    table_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    customer_name: DataTypes.STRING,
    status: {
      type: DataTypes.ENUM('ACTIVE', 'CLOSED', 'EXPIRED'),
      defaultValue: 'ACTIVE'
    },
    last_activity_at: DataTypes.DATE,
    expires_at: DataTypes.DATE,
  }, {
    tableName: 'sessions',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
    indexes: [
      // Speed up startSession validation: where: { qr_token_id, status: 'ACTIVE' }
      { fields: ['qr_token_id', 'status'] },
      // Speed up dashboard & admin lookups
      { fields: ['restaurant_id', 'status'] },
      // Performance for expiration cleanup tasks
      { fields: ['expires_at'] }
    ]
  });
};