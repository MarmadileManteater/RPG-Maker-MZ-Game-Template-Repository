
import { readFile } from 'fs/promises'

const jsonString = (await readFile(process.argv[2])).toString()

const json = JSON.parse(jsonString)

const exportJson = json.export
exportJson.export_name = json.name
exportJson.version = json.version

for (let key in exportJson) {
  console.log(`${key.toUpperCase()}=${exportJson[key]}`)
}