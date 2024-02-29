import { DataTypes, Model, Sequelize } from "sequelize";
import sqlite3 from "sqlite3";
import { SECRETS } from "./secrets";

/**
 * Seperate config for different database
 * default is sqlite in memory
 */

const sequelize = new Sequelize(
    {
        dialect: "sqlite",
        dialectModule: sqlite3,
        storage: SECRETS.DB_STORAGE! + "_" + SECRETS.NODE_ENV + "_sqlite3.db",
        logging: () => SECRETS.NODE_ENV !== "production",
    },
);

class User extends Model {
    declare id: number;
    declare username: string;
    declare email: string;
    declare hashedPassword: string;
}

User.init(
    {
        id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
            unique: true
        },
        username: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        hashedPassword: {
            type: DataTypes.STRING,
            allowNull: false,
        }
    },
    {
        sequelize,
        timestamps: false,
    });

User.sync();


class Device extends Model {
    declare id: number;
    declare name: string;
    declare userId: number;
}

Device.init(
    {
        id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
            unique: true
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: User,
                key: "id"
            }
        },
    },
    {
        sequelize,
        timestamps: false,
    });

Device.sync();

export { User, Device };