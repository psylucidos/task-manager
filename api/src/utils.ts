import { Task } from './task.interface';

export interface TableObject {
  columns: string[],
  rows: (string | number)[][],
  rules: any[],
  formats: any[],
  gap: number
}

function numberOfEscapeCharactersInString(str: string, character: string) {
  let count = 0;
  for (let i = 0; i < str.length; i += 1) {
    if (str[i] === character) {
      count += 1;
    }
  }
  return count;
}

function pad(str: string | number, maxLength: number) {
  str = String(str);
  let len: number = str.length;
  for(let i = 0; i < (maxLength - len); i += 1) {
    str += ' ';
  }
  return str;
}

const utils = {
  red: function (str: string) {
    return `\x1b[31m${str}\x1b[0m`
  },
  grey: function (str: string) {
    return `\x1b[90m${str}\x1b[0m`
  },
  getDate: function (): string {
    const today = new Date();
    const yyyy = today.getFullYear();
    let mm: number | string = today.getMonth() + 1;
    let dd: number | string = today.getDate();
  
    if (dd < 10) {
      dd = '0' + dd;
    }
    
    if (mm < 10) {
      mm = '0' + mm;
    }
  
    return dd + '/' + mm + '/' + yyyy;
  },
  findCurrentID: function (tasks: Task[]): number {
    let highestID: number = 0;
    tasks.forEach((task: Task) => {
      if (task.id > highestID) {
        highestID = task.id;
      }
    })
    return highestID;
  },
  // this function has issues with multiple escaped strings
  seperateArgs: function (args: string): string[] | null {
    if (numberOfEscapeCharactersInString(args, `'`) % 2 == 0) { // update 7 title 'work on task-manager'
      let input: string[] = args.split(' ');
      let output: string[] = [];
      let temp: string = '';
  
      let inString = false;
      for (let i = 0; i < input.length; i += 1) {
        if (inString) {
          if (input[i][input[i].length - 1] === `'`) {
            inString = false;
            temp += input[i].replace(/'/g, '');
            output.push(temp);
            temp = '';
          }
          temp += input[i] + ' ';
        } else {
          if (input[i][0] === `'`) {
            inString = true;
            temp += input[i].replace(/'/g, '');
            if (input[i][input[i].length - 1] === `'`) {
              inString = false;
              output.push(temp);
              temp = '';
            } else {
              temp += ' ';
            }
          } else {
            output.push(input[i]);
          }
        }
      }

      return output;
    } else {
      return null;
    }
  },
  findLongestStringLength(arr: any[]): number {
    let longest = 0;
    arr.forEach((item) => {
      let length = String(item).length;
      if (length > longest) {
        longest = length;
      }
    });
    return longest;
  },
  /*
  tableObject {
    columns: string[], // column titles
    rows: any[], // [[1,2,3], [2,4,7]]
    rules: [
      ['column name', function(value) => output],
      ...
    ],
    formats: [
      ['column name', function(value) => output],
      ...
    ],
    gap: number
  }
   */
  displayTable(tableObject: TableObject): void {
    let columnWidths: number[] = [];
    tableObject.columns.forEach((title) => {
      columnWidths.push(title.length);
    });
    tableObject.rules.forEach((rule: any[]) => {
      let columnIndex = tableObject.columns.indexOf(String(rule[0]));
      for (let i = 0; i < tableObject.rows.length; i++) {
        tableObject.rows[i][columnIndex] = rule[1](tableObject.rows[i][columnIndex], i);
      }
    });
    tableObject.rows.forEach((row) => {
      row.forEach((value: string | number, index: number) => {
        if (String(value).length > columnWidths[index]) {
          columnWidths[index] = String(value).length;
        }
      })
    });
    let columnTitles: string = '';
    tableObject.columns.forEach((title, index) => {
      columnTitles += pad(title, columnWidths[index] + tableObject.gap);
    });
    console.log(columnTitles);
    tableObject.rows.forEach((row, rowNumber) => {
      let rowOutput: string = '';
      row.forEach((value: string | number, index: number) => {
        let formatFunction = (value: string | number, rowNumber: number) => String(value)
        for (let i = 0; i < tableObject.formats.length; i += 1) {
          if (tableObject.formats[i][0] === tableObject.columns[index]) {
            formatFunction = tableObject.formats[i][1];
            break;
          }
        }
        rowOutput += formatFunction(pad(value, columnWidths[index] + tableObject.gap), rowNumber);
      })
      console.log(rowOutput);
    });
  }
}
