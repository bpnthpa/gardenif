'use server'

import { DataTypes, IntegerDataType, Model, Sequelize } from "sequelize";
import sqlite3 from "sqlite3";
import mariadb from "mariadb";

/**
 * Seperate config for different database
 * default is sqlite in memory
 */

let sequelize = new Sequelize(
    {
        dialect: "sqlite",
        dialectModule: sqlite3,
    }
);

switch (process.env.DB_DIALECT) {
    case 'sqlite':
        sequelize = new Sequelize(
            {
                dialect: 'sqlite',
                dialectModule: sqlite3,
                storage: process.env.DB_STORAGE!,
            },
        );
        break;
    case 'mariadb':
        sequelize = new Sequelize(
            process.env.DB_DATABASE!,
            process.env.DB_USER!,
            process.env.DB_PASSWORD!,
            {
                dialect: 'mariadb',
                dialectModule: mariadb,
                //logging: false,
            }
        );
        break;
    default:
}

class User extends Model {
    declare id: number;
    declare username: string;
    declare email: string;
    declare hashedPassword: string;

};
User.init({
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
        //modelName: 'User'
    })

/*const User = sequelize.define(
    'User',
    {
        id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        password: {
            type: DataTypes.STRING,
            allowNull: false,
        }
    },
    {
        timestamps: false,
    }
)
*/

User.sync();


const Device = sequelize.define(
    'Device',
    {
        id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
            unique: true
        },
        devicename: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: User,
                key: 'id'
            }
        }
    },
    {
        timestamps: false,
    }
)

Device.sync();

export { User }