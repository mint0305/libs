package db

import (
	"context"
	"database/sql"
	"fmt"
	"log"
	"time"

	"github.com/jmoiron/sqlx"
	_ "github.com/lib/pq"
)

// DBConfig defines the database connection settings.
type DBConfig struct {
	Host     string `yaml:"host"`
	Port     int    `yaml:"port"`
	User     string `yaml:"user"`
	Password string `yaml:"password"`
	DBName   string `yaml:"db_name"`
	SSLMode  string `yaml:"ssl_mode"`
}

// DBManager manages database access.
type DBManager struct {
	db *sqlx.DB
}

// NewDBManager creates a new database manager.
func NewDBManager(config DBConfig) (*DBManager, error) {
	connStr := fmt.Sprintf("host=%s port=%d user=%s password=%s dbname=%s sslmode=%s",
		config.Host, config.Port, config.User, config.Password, config.DBName, config.SSLMode)

	db, err := sqlx.Connect("postgres", connStr)
	if err != nil {
		return nil, fmt.Errorf("failed to connect to database: %w", err)
	}

	// Configure the connection pool.
	db.SetMaxOpenConns(3)
	db.SetMaxIdleConns(1)
	db.SetConnMaxLifetime(5 * time.Minute)

	// Verify the connection.
	if err := db.Ping(); err != nil {
		return nil, fmt.Errorf("failed to ping database: %w", err)
	}

	log.Println("Successfully connected to PostgreSQL database")
	return &DBManager{db: db}, nil
}

// GetDB returns the underlying sqlx.DB instance.
func (dm *DBManager) GetDB() *sqlx.DB {
	return dm.db
}

// Exec runs a SQL statement such as INSERT, UPDATE, or DELETE.
func (dm *DBManager) Exec(ctx context.Context, query string, args ...interface{}) (sql.Result, error) {
	return dm.db.ExecContext(ctx, query, args...)
}

// QueryRow queries a single row.
func (dm *DBManager) QueryRow(ctx context.Context, dest interface{}, query string, args ...interface{}) error {
	return dm.db.QueryRowContext(ctx, query, args...).Scan(dest)
}

// Get loads a single row into a destination struct using sqlx.Get.
func (dm *DBManager) Get(ctx context.Context, dest interface{}, query string, args ...interface{}) error {
	return dm.db.GetContext(ctx, dest, query, args...)
}

// Query loads multiple rows into the destination.
func (dm *DBManager) Query(ctx context.Context, dest interface{}, query string, args ...interface{}) error {
	return dm.db.SelectContext(ctx, dest, query, args...)
}

// BeginTx starts a transaction.
func (dm *DBManager) BeginTx(ctx context.Context, opts *sql.TxOptions) (*sqlx.Tx, error) {
	return dm.db.BeginTxx(ctx, opts)
}

// Close closes the database connection.
func (dm *DBManager) Close() error {
	if dm.db != nil {
		return dm.db.Close()
	}
	return nil
}

// Ping checks database connectivity.
func (dm *DBManager) Ping(ctx context.Context) error {
	return dm.db.PingContext(ctx)
}

// HealthCheck returns true when the database is reachable.
func (dm *DBManager) HealthCheck(ctx context.Context) bool {
	err := dm.Ping(ctx)
	return err == nil
}

