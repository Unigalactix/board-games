import { test } from 'node:test'
import assert from 'node:assert/strict'
import { inviteLink, parseInviteCode } from './invite.js'

test('invite link opens the game with the room code inside the hash', () => {
  assert.equal(
    inviteLink('couple-snakes', 'BGGG', 'https://unigalactix.github.io/board-games/'),
    'https://unigalactix.github.io/board-games/#/couple-snakes?room=BGGG',
  )
})

test('invite link strips any existing hash or query from the base', () => {
  assert.equal(
    inviteLink('couple-chess', 'K7QX', 'https://example.com/board-games/?x=1#/couple-ludo'),
    'https://example.com/board-games/#/couple-chess?room=K7QX',
  )
})

test('parseInviteCode reads the code back out of an invite hash', () => {
  assert.equal(parseInviteCode('#/couple-snakes?room=BGGG'), 'BGGG')
  assert.equal(parseInviteCode('#/couple-catan?room=k7qx'), 'K7QX')
})

test('parseInviteCode returns null when there is no valid code', () => {
  assert.equal(parseInviteCode('#/couple-snakes'), null)
  assert.equal(parseInviteCode('#/'), null)
  assert.equal(parseInviteCode(''), null)
  assert.equal(parseInviteCode('#/couple-snakes?room=OOOO'), null) // O is not in the code alphabet
  assert.equal(parseInviteCode('#/couple-snakes?room=TOOLONG'), null)
})

test('invite links round-trip: a built link parses back to the same code', () => {
  const link = inviteLink('couple-ludo', 'M4Z8', 'https://unigalactix.github.io/board-games/')
  assert.equal(parseInviteCode(link.slice(link.indexOf('#'))), 'M4Z8')
})
