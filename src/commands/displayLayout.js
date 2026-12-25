const convertDisplayElement = require('../converters/displayElementConverter');
const { DisplayElement } = require('../elements/displayElement');

/**
 * Управление набором элементов пользовательского экрана Divoom.
 *
 * Хранит DisplayElement, преобразует их в формат Divoom API
 * и отправляет готовый layout на устройство через DivoomClient.
 */
class DisplayLayout {
  constructor(client, backgroundUrl) {
    this.client = client;
    this.backgroundUrl = backgroundUrl;
    this.elements = [];
    this.toggle = false;
  }

  /**
   * Добавляет элемент в layout.
   *
   * Принимает только экземпляры DisplayElement.
   *
   * @param {DisplayElement} element - элемент для добавления
   */
  add(element) {
    if (!(element instanceof DisplayElement)) {
      throw new TypeError('Expected DisplayElement');
    }

    const existingIndex = this.elements.findIndex(
      (item) => item.key === element.key,
    );

    if (existingIndex !== -1) {
      this.elements[existingIndex] = element;
      return;
    }

    this.elements.push(element);
  }

  /**
   * Формирует и отправляет пользовательский экран на устройство.
   *
   * Каждый DisplayElement преобразуется в формат Divoom API
   * перед формированием DispList.
   *
   * @returns {Promise<Object>} ответ устройства
   */
  send() {
    const displayList = this.elements.map((element, index) =>
      convertDisplayElement(element, index + 1),
    );
    this.toggle = !this.toggle;

if (this.toggle) {
  displayList.push({
    ID: 999,
    Type: 'Year',
    StartX: -10,
    StartY: -10,
    Width: 1,
    Height: 1,
    Align: 0,
    FontSize: 1,
    FontID: 52,
    FontColor: '#000000',
    BgColor: '#000000',
  });
} else {
  const index = displayList.findIndex((item) => item.ID === 999);

  if (index !== -1) {
    displayList.splice(index, 1);
  }
}
  
    return this.client.sendCommand({
      Command: 'Device/EnterCustomControlMode',
      BackgroudImageAddr: this.backgroundUrl,
      BackgroudImageLocalFlag: 0,
      DispList: displayList,
    });
  }

  /**
   * Находит элемент по ключу.
   *
   * @param {string} key - ключ элемента
   * @returns {DisplayElement|undefined} найденный элемент или undefined
   */
  find(key) {
    return this.elements.find((element) => element.key === key);
  }

  /**
   * Удаляет элемент из макета по его уникальному ключу.
   *
   * @param {string} key - уникальный ключ удаляемого элемента
   * @returns {boolean} true, если элемент найден и удалён,
   *                    false, если элемент не найден
   */
  remove(key) {
    const index = this.elements.findIndex((element) => element.key === key);

    if (index === -1) {
      return false;
    }

    this.elements.splice(index, 1);

    return true;
  }
}

module.exports = DisplayLayout;
