package org.kakehashi.android.data

/**
 * Copies the lists kept on the phone into the reader's account, as the web app merges what was saved
 * before sign-in. The copy is additive: lists with the same name are reused and words already there
 * are kept. Changes made afterwards stay on each side.
 */
suspend fun KakehashiApi.mergeLocalLists(store: LocalStore) {
    val remote = myLists()
    for (local in store.lists()) {
        val target = remote.firstOrNull { it.name == local.name }?.id ?: createList(local.name).id
        val already = listEntries(target).map { it.entryId }.toSet()
        for (entryId in store.entryIds(local.id)) {
            if (entryId !in already) addToList(target, entryId)
        }
    }
}
