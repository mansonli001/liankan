const fs = require('fs')
const path = require('path')

const puzzlesDir = path.join(__dirname, '../public/puzzles')

function validatePuzzle(filePath) {
  const errors = []
  let data
  
  try {
    data = JSON.parse(fs.readFileSync(filePath, 'utf-8'))
  } catch (e) {
    errors.push(`JSON解析错误: ${e.message}`)
    return errors
  }

  const { id, theme, episode, words, groups } = data

  // 验证基本字段
  if (!id || !/^\d{8}$/.test(id)) {
    errors.push('id必须是YYYYMMDD格式的8位数字')
  }

  if (!theme) {
    errors.push('theme不能为空')
  }

  if (!Number.isInteger(episode) || episode <= 0) {
    errors.push('episode必须是正整数')
  }

  // 验证words
  if (!Array.isArray(words) || words.length !== 16) {
    errors.push('words必须是包含16个词的数组')
  } else {
    const uniqueWords = new Set(words)
    if (uniqueWords.size !== 16) {
      errors.push('words中存在重复词')
    }
  }

  // 验证groups
  if (!Array.isArray(groups) || groups.length !== 4) {
    errors.push('groups必须包含4组')
  } else {
    const levels = new Set()
    const allWords = new Set()
    
    for (const group of groups) {
      if (![0, 1, 2, 3].includes(group.level)) {
        errors.push(`group level必须是0-3，当前为${group.level}`)
      }
      if (levels.has(group.level)) {
        errors.push(`存在重复的level: ${group.level}`)
      }
      levels.add(group.level)

      if (!['green', 'yellow', 'orange', 'red'].includes(group.color)) {
        errors.push(`color必须是green/yellow/orange/red之一，当前为${group.color}`)
      }

      if (!group.label) {
        errors.push(`level ${group.level} 的label不能为空`)
      }

      if (!Array.isArray(group.words) || group.words.length !== 4) {
        errors.push(`level ${group.level} 的words必须包含4个词`)
      } else {
        for (const word of group.words) {
          if (!words.includes(word)) {
            errors.push(`level ${group.level} 中的词 "${word}" 不在words列表中`)
          }
          if (allWords.has(word)) {
            errors.push(`词 "${word}" 在多个组中出现`)
          }
          allWords.add(word)
        }
      }

      // 红色组必须有revealText
      if (group.color === 'red' && !group.revealText) {
        errors.push('红色组必须包含revealText')
      }
    }
  }

  return errors
}

function main() {
  if (!fs.existsSync(puzzlesDir)) {
    console.log('puzzles目录不存在')
    return
  }

  const files = fs.readdirSync(puzzlesDir).filter(f => f.endsWith('.json'))
  
  if (files.length === 0) {
    console.log('没有找到题目文件')
    return
  }

  let allPassed = true
  
  for (const file of files) {
    const filePath = path.join(puzzlesDir, file)
    const errors = validatePuzzle(filePath)
    
    if (errors.length > 0) {
      console.log(`❌ ${file}`)
      for (const err of errors) {
        console.log(`  - ${err}`)
      }
      allPassed = false
    } else {
      console.log(`✅ ${file}`)
    }
  }

  if (allPassed) {
    console.log('\n所有题目验证通过！')
  } else {
    process.exit(1)
  }
}

main()