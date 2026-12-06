
import { readFile, writeFile, readdir } from 'fs/promises'
import { join } from 'path'

function error(message) {
    if (process.argv.indexOf('--no-ansi') != -1) {
        console.log(`[ERR]: ${message}`)
    } else {
        console.log(`\x1b[31m[ERR]:\x1b[0m ${message}`)
    }
}

/**
 * 
 * @param {string} file content of json file
 * @returns {bool} is formatted
 */
function isFormatted(file) {
    return file.match(/[\]\}\"0-9],[^\n]+/g) == null
}

function format(fileString) {
    return JSON.stringify(JSON.parse(fileString), null, 2)
}

function minify(fileString) {
    return JSON.stringify(JSON.parse(fileString))
}

const projectString = (await readFile('./package.json')).toString()

const projectJson = JSON.parse(projectString).export

const projectPath = projectJson.project_path

if (projectPath == "") {
    process.exit(0)
}

const dataPath = join(projectPath, './data')

const dataFiles = (await readdir(dataPath))

let anyUgly = false

for (let file of dataFiles) {
    const fileString = (await readFile(join(dataPath, file))).toString()
    if (process.argv.indexOf('--minify') != -1) {
        await writeFile(join(dataPath, file), minify(fileString))
        console.log(`Minified: ${projectPath}/data/${file}`)
    } else if (process.argv.indexOf('--fix') != -1) {
        const formatted = isFormatted(fileString)
        if (!formatted) {
            await writeFile(join(dataPath, file), format(fileString))
            console.log(`Formatted: ${projectPath}/data/${file}`)
        }
    } else if (process.argv.indexOf('--fix') == -1) {
        const formatted = isFormatted(fileString)
        if (!formatted) {
            error(`${projectPath}/data/${file} is not pretty!`)
            anyUgly = true
        }
    }
}

if (anyUgly) {
    console.log('')
    console.log(`Run 'pnpm lint --fix' to fix`)
    process.exit(1)
}